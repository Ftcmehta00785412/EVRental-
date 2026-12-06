# Dhawak (`dhawak.com`) — Zero-Cost Production Deployment Guide

Dhawak is architected to run **100% on free-tier infrastructure** with zero Cloud Run containers, Cloud Functions, Cloud Storage buckets, or paid VPS servers:
- **Frontend**: Cloudflare Pages (`dist/`)
- **API & Webhooks**: Cloudflare Worker ES module (`worker.ts`) using Web Crypto & Firestore REST API
- **Database & Auth**: Firebase **Spark (Free)** Plan (Authentication + Cloud Firestore)
- **Payments**: Razorpay Standard Checkout + signed webhooks
- **Logistics**: Shiprocket API (cached token, serviceability, adhoc shipments, AWB tracking)
- **Email**: Resend Free Tier (`orders@dhawak.com`)
- **Analytics**: Google Analytics 4 (`VITE_GA4_MEASUREMENT_ID`)

---

## Step 1 — Firebase Spark Setup (Auth & Firestore)
1. Confirm your project in [Firebase Console](https://console.firebase.google.com/) is on the **Spark (No-cost)** plan:
   - Project ID: `gen-lang-client-0208308748`
   - Firestore Database ID: `ai-studio-spikeshouse-768b3763-a474-47e3-b271-e8f9949806bf`
2. Enable **Authentication -> Sign-in method -> Google**.
3. Add authorized domains (`dhawak.com`, `www.dhawak.com`, `<your-app>.pages.dev`, `localhost`).
4. Deploy hardened rules from the repo root:
   ```bash
   npx eslint firestore.rules
   firebase deploy --only firestore:rules
   ```
5. Create a **Service Account** for the Cloudflare Worker so `worker.ts` can verify orders & execute atomic stock transactions over Firestore REST:
   - Go to **Google Cloud Console -> IAM & Admin -> Service Accounts**.
   - Create service account `dhawak-worker` with role **Cloud Datastore User** (`roles/datastore.user`).
   - Create a JSON key -> copy `client_email` (`FIREBASE_SERVICE_ACCOUNT_EMAIL`) and `private_key` (`FIREBASE_SERVICE_ACCOUNT_PRIVATE_KEY`). Keep this JSON strictly out of Git.

---

## Step 2 — Shiprocket API User Setup
1. Log in to [Shiprocket](https://app.shiprocket.in/) -> **Settings -> API -> Configure API User**.
2. Create a dedicated API user email & password (distinct from your main dashboard login).
3. Ensure your Mumbai pickup location (`Primary`, PIN `401107`) is verified in **Settings -> Pickup Addresses**.

---

## Step 3 — Razorpay Test & Live Setup
1. Log in to [Razorpay Dashboard](https://dashboard.razorpay.com/) (stay in **Test Mode** first).
2. Go to **Account & Settings -> API Keys** -> generate **Test Key ID** (`rzp_test_...`) and **Key Secret**.
3. Deploy your Cloudflare Worker first (Step 4), then go to **Account & Settings -> Webhooks -> Add New Webhook**:
   - **Webhook URL**: `https://<your-worker-url>/api/razorpay-webhook`
   - **Secret**: Choose a strong random string and save it as `RAZORPAY_WEBHOOK_SECRET`.
   - **Active Events**: check `payment.captured`, `order.paid`, and `payment.failed`.

---

## Step 4 — Resend Free-Tier Email Setup
1. Sign up at [Resend](https://resend.com/) (Free plan: 3,000 emails/month, 100/day).
2. Add your domain `dhawak.com` and add the requested `SPF` / `DKIM` DNS records in Cloudflare DNS.
3. Generate a sending API Key (`re_...`) for `RESEND_API_KEY` and set `RESEND_FROM_EMAIL="Dhawak Orders <orders@dhawak.com>"` in `wrangler.toml`.

---

## Step 5 — Deploy the Cloudflare Worker (`worker.ts`)
1. Authenticate Wrangler with your free Cloudflare account:
   ```bash
   npx wrangler login
   ```
2. Review `[vars]` in `wrangler.toml` (`FIREBASE_PROJECT_ID`, `FIREBASE_DATABASE_ID`, `ALLOWED_ORIGINS`, `SHIPROCKET_PICKUP_PINCODE`, `COD_MAX_ORDER_INR`, `COD_REQUIRE_PREPAID_FIRST_ORDER`).
3. Upload all **required Worker secrets** (never put these in `wrangler.toml` or Git):
   ```bash
   npx wrangler secret put FIREBASE_SERVICE_ACCOUNT_EMAIL
   npx wrangler secret put FIREBASE_SERVICE_ACCOUNT_PRIVATE_KEY
   npx wrangler secret put RAZORPAY_KEY_ID
   npx wrangler secret put RAZORPAY_KEY_SECRET
   npx wrangler secret put RAZORPAY_WEBHOOK_SECRET
   npx wrangler secret put SHIPROCKET_EMAIL
   npx wrangler secret put SHIPROCKET_PASSWORD
   npx wrangler secret put RESEND_API_KEY
   npx wrangler secret put TURNSTILE_SECRET_KEY
   # Optional secret for manual cron trigger endpoint:
   npx wrangler secret put CRON_SECRET
   ```
   > **Tip for `FIREBASE_SERVICE_ACCOUNT_PRIVATE_KEY`**: Paste the entire PEM string starting with `-----BEGIN PRIVATE KEY-----` and ending with `-----END PRIVATE KEY-----`.
4. Deploy the Worker (includes the `*/15 * * * *` Cron trigger that releases abandoned unpaid reservations AND retries any orders marked `needs_retry`):
   ```bash
   npx wrangler deploy
   ```
   Copy your deployed URL (e.g. `https://dhawak-api.<your-subdomain>.workers.dev` or custom route `https://api.dhawak.com`).

---

## Step 6 — Deploy Frontend to Cloudflare Pages
1. Connect your GitHub repository in **Cloudflare Dashboard -> Workers & Pages -> Create -> Pages**.
2. Build settings:
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
3. Add Cloudflare Pages **Environment Variables** (Production & Preview):
   - `VITE_API_BASE_URL` = `https://dhawak-api.<your-subdomain>.workers.dev`
   - `VITE_TURNSTILE_SITE_KEY` = your Cloudflare Turnstile Site Key (free unlimited bots/spam protection)
   - `VITE_FIREBASE_APPCHECK_SITE_KEY` = your Google reCAPTCHA v3 site key registered in Firebase App Check
   - `VITE_GA4_MEASUREMENT_ID` = `G-XXXXXXXXXX` (your Google Analytics 4 property ID)
   - `VITE_WHATSAPP_NUMBER` = `919820411290` (your support WhatsApp number)
4. Add custom domain `dhawak.com` and `www.dhawak.com` in Pages -> Custom Domains (SSL provisioned free automatically).
5. Place real muted compressed hero track video files in `/public/hero/`:
   - `/public/hero/hero-video.mp4`
   - `/public/hero/hero-video.webm`
   - (`/public/hero/hero-poster.jpg` is already included as immediate poster & reduced-motion fallback.)

---

## Step 7 — Go-Live Checklist
1. Open `https://dhawak.com/admin`, sign in with `vinay@manthanworld.com`, click **Seed Default Catalog**, and verify products load on `/category`.
2. Complete every check in `TESTING.md` using Razorpay Test Keys (`rzp_test_*`).
3. Update Seller GSTIN placeholder (`27AABCD1234E1Z5`) in `src/components/InvoicePage.tsx` with your registered Indian GSTIN.
4. Switch Razorpay Dashboard to **Live Mode**, generate Live Keys (`rzp_live_*`), re-run:
   ```bash
   npx wrangler secret put RAZORPAY_KEY_ID
   npx wrangler secret put RAZORPAY_KEY_SECRET
   npx wrangler secret put RAZORPAY_WEBHOOK_SECRET
   ```
   and configure the live Webhook URL `https://<your-worker-url>/api/razorpay-webhook`.
5. Place one real ₹100+ test order and verify: Razorpay webhook logs `200`, Firestore stock decrements once, Shiprocket creates an AWB, Resend delivers the email, and GA4 Realtime records `purchase`.

---

## Free-Tier Limits & Important Caveats You Should Know
Everything in this codebase runs strictly on free plans today. Keep these platform quotas in mind as traffic scales:

1. **Cloudflare Workers Free Plan**:
   - **100,000 requests/day**, **10ms CPU time per invocation**. Our Worker keeps CPU tiny (~1–3ms for Web Crypto + JSON), and uses isolate-local in-memory rate limiting. Note: in-memory rate limits reset per edge PoP/isolate (for global DDoS/bot limits without paying for Durable Objects, turn on **1 free WAF Rate Limiting Rule** in Cloudflare Dashboard).
2. **Cloudflare Pages Free Plan**:
   - **Unlimited bandwidth** and **500 builds/month**. Product photos & hero video files stored under `public/` / `src/assets/` serve directly from Cloudflare Pages CDN free, subject to Cloudflare Pages' **25 MiB per-file limit** (keep `hero-video.mp4` / `.webm` under ~10–15 MiB).
3. **Firebase Spark (Free) Plan & App Check**:
   - **50,000 Firestore reads/day**, **20,000 writes/day**, **20,000 deletes/day**, **1 GiB storage**, **50,000 Monthly Active Users** for Google Auth. Public catalog & review browsing now hits Cloudflare Cache API (`/api/catalog`, `/api/reviews`) rather than direct Firestore reads, stretching Spark quota dramatically.
   - **Firebase App Check (`ReCaptchaV3Provider`)**: Google reCAPTCHA v3 is free up to **10,000 assessments/month**; above that Google Cloud reCAPTCHA charges apply unless traffic stays below 10k/mo or you switch App Check off. **Cloudflare Turnstile** on public contact/newsletter forms has **unlimited free** requests.
4. **Resend Free Plan**:
   - **3,000 emails/month** and **100 emails/day**, custom sending domain (`dhawak.com`) supported free (1 domain limit). Transactional confirmation + shipped + cancelled = max 2–3 emails per order (~33–50 orders/day max on free tier).
5. **Razorpay & Shiprocket (Transaction Fees, Zero Monthly Fee)**:
   - **Razorpay**: ₹0 setup / ₹0 monthly maintenance fee, **~2% + GST platform fee per settled payment** (standard Indian payment gateway charge—cannot be eliminated on any live UPI/card gateway).
   - **Shiprocket**: Lite plan has ₹0 monthly subscription; courier **freight / COD charges apply per actual parcel shipped**. If an API error prevents immediate AWB creation after payment capture, the order stays paid/confirmed and enters `needs_retry` for automatic 15-minute cron & manual admin retry.
6. **WhatsApp Click-to-Chat (`wa.me`) vs WhatsApp Business API**:
   - Using `<a href="https://wa.me/...">` is **100% free** with zero per-conversation fees (automated server-sent WhatsApp order notifications via Meta Cloud API would incur Meta utility template charges after free quotas, so automated notifications use Resend email instead).
