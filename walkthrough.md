# Security Summary

Dhawak (`dhawak.com`) has been audited and hardened across Firestore rules, Cloudflare Worker (`worker.ts`), and client code to run strictly on free-tier infrastructure while enforcing server-authoritative order creation, inventory locking, and administrative access control.

## Threat Model & Architectural Fixes Applied

1. **Isolation of Administrative Allow-List (`adminEmails`)**
   - *Before*: Signed-in customers could probe `/adminEmails/{email}` via direct Firestore reads (`getDoc`).
   - *After*: `firestore.rules` restricts `adminEmails` `get`, `list`, `create`, and `delete` exclusively to verified admins (`isAdmin()`). Client UI queries `GET /api/auth/role` on the Worker, which cryptographically verifies the Firebase ID token (`RS256`) and inspects `adminEmails` via Service Account credentials only after confirming `email_verified === true`.
   - *Server Enforcement*: Every privileged endpoint (`/api/create-shipment`, `/api/admin/orders/ship`, `/api/admin/newsletter`, `/api/admin/products/*`, `/api/orders/expire-unpaid`) independently verifies the Bearer Firebase ID token and server-side admin allow-list before executing.

2. **Server-Authoritative Orders, Pricing & Stock Atomicity (`orders` & `products`)**
   - *Before*: Client checkout wrote orders directly to Firestore with client-supplied totals and status.
   - *After*: `firestore.rules` sets `allow create, update, delete: if false;` on `/orders/{orderId}` for all client SDK requests. Orders are created and mutated **exclusively** by the Cloudflare Worker Service Account via Firestore REST Transactions.
   - `/api/create-order` ignores browser prices/totals, reads authoritative `priceInr`, `weightGrams`, `codEnabled`, and `sizes` directly from Firestore `products/{id}`, computes discounts, GST, Shiprocket shipping, and COD fees server-side, and increments `sizes[i].reserved` inside an optimistic Firestore transaction (`currentDocument.updateTime`) to eliminate last-pair oversell race conditions.

3. **Idempotent Webhook Source of Truth (`processedWebhooks`)**
   - Razorpay `POST /api/razorpay-webhook` verifies `X-Razorpay-Signature` using constant-time byte comparison (`timingSafeEqualString`) over Web Crypto HMAC-SHA256 (`RAZORPAY_WEBHOOK_SECRET`).
   - Captured payments atomically deduct `stock` (`stock >= qty`), clear `reserved`, write `paymentStatus: 'paid'` / `status: 'Confirmed'`, and record `/processedWebhooks/{eventId}` inside the same Firestore transaction, guaranteeing duplicate webhooks never double-deduct stock or create duplicate Shiprocket shipments.

4. **Secret Hygiene & Transport Hardening**
   - All secrets (`FIREBASE_SERVICE_ACCOUNT_*`, `RAZORPAY_*`, `SHIPROCKET_*`, `RESEND_API_KEY`, `CRON_SECRET`) reside strictly in Cloudflare Worker secrets (`wrangler secret put`) and are never bundled into Vite (`VITE_*`) client builds or logged.
   - CORS on `worker.ts` restricts cross-origin browser requests strictly to `https://dhawak.com`, `https://www.dhawak.com`, `https://*.pages.dev`, and local `localhost:3000` dev, alongside IP-scoped rate limiting (`checkRateLimit`).

---

## PoC Verification

| Vector Tested | Attempted Abuse / Request | Outcome & Verification |
| :--- | :--- | :--- |
| **Customer Reading `adminEmails`** | Authenticated non-admin client calls `getDoc(doc(db, 'adminEmails', 'vinay@manthanworld.com'))` | **BLOCKED**: `firestore.rules` enforces `allow get: if isAdmin()`, rejecting all non-admin clients with `PERMISSION_DENIED`. |
| **Client-Side Order Forgery / Price Tampering** | Authenticated client attempts `setDoc(doc(db, 'orders', 'DH-FAKE'), { totalInr: 1, status: 'Confirmed' })` or sends `totalInr: 1` to `POST /api/create-order` | **BLOCKED**: Firestore rejects all client writes (`allow create, update, delete: if false`); Worker `create-order` ignores client prices and locks Razorpay order amount strictly to Firestore catalog prices (`1399500` paise for Superfly Elite 2). |
| **Cross-User Order & Address Access** | Signed-in User B queries `/orders` or `/users/{userA}/addresses` | **BLOCKED**: `orders` `get`/`list` checks `resource.data.userId == request.auth.uid || isAdmin()`; `users/{userId}` subcollections enforce `isOwner(userId)` (`email_verified == true && uid == userId`). |
| **Webhook Spoofing & Replay** | Forged `POST /api/razorpay-webhook` without valid `X-Razorpay-Signature`, or duplicate `X-Razorpay-Event-Id` replay | **BLOCKED**: Invalid HMAC signature returns `401 Unauthorized`; duplicate event IDs return `{ ok: true, idempotent: true }` without mutating `products` stock or triggering duplicate shipments. |
| **Concurrent Last-Item Oversell** | Two simultaneous `POST /api/create-order` requests when `stock - reserved == 1` | **BLOCKED**: Firestore transaction precondition (`updateTime`) commits only one reservation; the competing request fails/retries and returns `409 Conflict` ("Out of stock... has just been claimed"). |
| **Unverified Email Admin Escalation** | Forged or unverified-email JWT sent to `/api/create-shipment` or `/api/auth/role` | **BLOCKED**: `verifyFirebaseIdToken` verifies RS256 signature against Google public JWKs, `aud`/`iss`/`exp`, and rejects `email_verified !== true` with `403 Forbidden`. |
