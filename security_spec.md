# Dhawak Firestore Security Specification

## 1. Data Invariants
1. **Default Deny**: Every unmatched path denies all reads and writes (`allow read, write: if false`).
2. **Verified Identity**: Every authenticated read/write requires `request.auth != null && request.auth.token.email_verified == true`.
3. **Admin Allow-List Isolation**: `/adminEmails/{emailId}` is completely unreadable (`get`/`list`) and unwritable by non-admin customers; `isAdmin()` checks verified email ownership (`vinay@manthanworld.com` or existence in `adminEmails`), and Worker `/api/admin/*` endpoints re-enforce the exact check on the server.
4. **Catalog Protection**: `/products/{productId}` is publicly readable; creates, price changes, stock updates, and deletes are strictly limited to verified admins (plus atomic stock deduction via Cloudflare Worker service account).
5. **Worker-Only Orders**: `/orders/{orderId}` sets `allow create, update, delete: if false` for ALL browser clients. Orders, totals, payment statuses, stock reservations, and shipment AWBs can only be written by the Cloudflare Worker via service-account REST transactions. Customers can only read (`get`/`list`) orders where `resource.data.userId == request.auth.uid`.
6. **PII Isolation**: Saved addresses, wishlists, contact messages, and newsletter subscribers are strictly isolated to their owner or admins.
7. **Ledger Isolation**: `/processedWebhooks/{eventId}` denies all client access (`allow read, write: if false`).

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. **Customer Reading `adminEmails`**: Non-admin signed-in user calling `getDoc` or `getDocs` on `/adminEmails/{email}`.
2. **Self-Assigned Admin Escalation**: Non-admin user creating `/adminEmails/attacker@example.com`.
3. **Client-Side Order Creation**: Verified customer calling `setDoc` directly on `/orders/DH-FAKE` with `totalInr: 1` or `paymentStatus: 'paid'`.
4. **Order Status / Payment Status Tampering**: Customer updating their own `/orders/DH-1042` to set `status: 'Confirmed'` or `paymentStatus: 'paid'`.
5. **Non-Admin Price or Stock Tampering**: Signed-in buyer updating `priceInr` or `sizes` on `/products/sh-sprint-superfly-2`.
6. **Unverified Admin Email Spoof**: Request with `email_verified: false` claiming admin email writing to `/products/p1`.
7. **Cross-User Order Read**: User A attempting `getDoc` or `where('userId', '==', 'userB')` on `/orders`.
8. **Cross-User Address Read/Write**: User A attempting to read or write `/users/userB/addresses/addr1`.
9. **Newsletter Email Harvesting**: Non-admin user calling `getDocs` on `/newsletterSubscribers` or `/contactMessages`.
10. **Client-Side Newsletter / Webhook Poisoning**: Browser client calling `setDoc` on `/newsletterSubscribers/spam` or `/processedWebhooks/evt1`.
11. **Timestamp Forgery**: Submitting a review or contact message with a forged client timestamp instead of `request.time`.
12. **ID Poisoning / Array Overflow**: Submitting > 20 size rows or a > 128-char ID path.
