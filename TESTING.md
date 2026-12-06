# Dhawak (`dhawak.com`) — Razorpay Test-Mode & Safety Verification Checklist

Run these 8 verification tests before switching Razorpay from `rzp_test_*` keys to `rzp_live_*` keys.

## Prerequisites
- Worker deployed with **Test Mode** Razorpay secrets (`RAZORPAY_KEY_ID=rzp_test_...`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`), `FIREBASE_SERVICE_ACCOUNT_*`, and `RESEND_API_KEY`.
- Razorpay Dashboard **Test Mode** -> **Webhooks** configured to `https://<your-worker-url>/api/razorpay-webhook` with active events:
  - `payment.captured`
  - `order.paid`
  - `payment.failed`
- Catalog seeded in Firestore via `/admin` -> **Seed Default Catalog**.

---

## 1. Successful Payment (End-to-End Webhook Truth)
1. Pick a product in stock (note current `stock` and `reserved` in `/admin` or Firestore, e.g., `UK 8` `stock: 6, reserved: 0`).
2. Add 1 pair to cart -> go to `/checkout` -> enter valid serviceable PIN (e.g., `411045`).
3. Click **Pay with Razorpay** -> in Razorpay Test Modal choose **UPI / Success** (`success@razorpay`).
4. **Expected**:
   - Browser verifies signature via `POST /api/verify-payment` -> order shows **Pending Payment** / awaiting webhook capture.
   - Within 1–3 seconds, Razorpay sends `payment.captured` to `POST /api/razorpay-webhook`.
   - Firestore `/orders/{orderNumber}` updates live to `status: "Confirmed"`, `paymentStatus: "paid"`, `stockDeducted: true`, `stockReserved: false`, and includes `awbNumber`.
   - Product `UK 8` now has `stock: 5, reserved: 0`.
   - Customer receives Resend **Order Confirmed** email and can open `/invoice/{orderNumber}` with GST breakdown.

## 2. Failed Payment (Stock Release)
1. Start Razorpay checkout for `UK 8` (`stock: 5, reserved: 0`).
2. Verify while modal is open that `reserved` increments to `1`.
3. In Razorpay Test Modal, choose **Card / Netbanking -> Failure** (`failure@razorpay` or Decline OTP).
4. **Expected**:
   - Client SDK `payment.failed` fires `POST /api/orders/fail-or-cancel` (and/or Razorpay sends `payment.failed` webhook).
   - Order transitions to `status: "Cancelled"`, `paymentStatus: "failed"`.
   - Product `UK 8` returns to `stock: 5, reserved: 0`.

## 3. Cancelled Payment (Modal Dismissed)
1. Start Razorpay checkout -> confirm `reserved` becomes `1`.
2. Close the Razorpay popup (`X` button) without paying.
3. **Expected**:
   - `modal.ondismiss` invokes `POST /api/orders/fail-or-cancel` with `reason: "cancelled"`.
   - `reserved` immediately drops back to `0` so another athlete can purchase that pair.
4. Also test **abandoned tab** (close browser tab during Razorpay modal):
   - Trigger `POST /api/orders/expire-unpaid` (or wait for the 15-minute Cloudflare Cron trigger after the 20-minute TTL).
   - Order becomes `Cancelled` (`paymentStatus: "expired"`) and `reserved` is released.

## 4. Duplicate Webhook (Idempotency Check)
1. Copy the raw JSON body and `X-Razorpay-Signature` + `X-Razorpay-Event-Id` headers from a captured `payment.captured` webhook delivery in Razorpay Dashboard (Webhook Logs).
2. Replay the exact same webhook `POST` twice with `curl` to `/api/razorpay-webhook`:
   ```bash
   curl -X POST https://<your-worker-url>/api/razorpay-webhook \
     -H "Content-Type: application/json" \
     -H "X-Razorpay-Signature: <copied-signature>" \
     -H "X-Razorpay-Event-Id: <copied-event-id>" \
     --data-binary @webhook_payload.json
   ```
3. **Expected**:
   - Second call returns `200 OK` with `{"ok":true,"idempotent":true}`.
   - Firestore `/processedWebhooks/{eventId}` blocks re-execution.
   - Product `stock` is NOT decremented a second time, NO duplicate Shiprocket shipment is created, and NO duplicate confirmation email is sent.

## 5. Price Tampering Attempt
1. Intercept `POST /api/create-order` using browser DevTools / `curl` with a valid Firebase ID token, injecting bogus fields such as `"priceInr": 1`, `"totalInr": 1`, `"subtotalInr": 1`, `"shippingInr": 0`:
   ```bash
   curl -X POST https://<your-worker-url>/api/create-order \
     -H "Authorization: Bearer <FIREBASE_ID_TOKEN>" \
     -H "Content-Type: application/json" \
     -d '{"items":[{"productId":"sh-sprint-superfly-2","ukSize":"UK 8","quantity":1}],"address":{"fullName":"Test Athlete","phone":"9820411290","email":"test@dhawak.com","addressLine":"101 Track Lane","pinCode":"411045","city":"Pune","state":"Maharashtra"},"paymentMethod":"razorpay","totalInr":1,"priceInr":1}'
   ```
2. **Expected**:
   - Worker ignores all client amounts, loads `priceInr` (`13995`) strictly from Firestore `products/sh-sprint-superfly-2`, and returns `amountPaise: 1399500` (`₹13,995`), never `₹1`.

## 6. Last-Item Stock Race (Concurrent Oversell Prevention)
1. In `/admin`, set any model size (e.g., `Adizero Prime SP2 Carbon` `UK 7`) to `stock: 1`, `reserved: 0`.
2. Open two signed-in browser sessions (Session A and Session B), add that `UK 7` item in both carts, and click **Pay with Razorpay** simultaneously.
3. **Expected**:
   - Firestore optimistic transaction preconditions (`currentDocument.updateTime`) allow **only one** request to lock `reserved: 1`.
   - The second request fails cleanly with HTTP `409 Conflict` and displays: `"Out of stock: Adizero Prime SP2 Carbon (UK 7) has just been claimed."`
   - Zero negative stock is ever recorded.

## 7. Cash on Delivery (COD) Order Flow
1. Test a **non-COD product** (`Air Zoom Maxfly 2 Proto` if in stock, or toggle `COD Allowed` off in `/admin`):
   - Confirm COD toggle is hidden and message states prepaid-only.
2. Select a **COD-eligible product** + serviceable COD PIN (e.g., `411045`):
   - Verify ₹99 COD fee is added automatically when subtotal < ₹9,999 (and ₹0 fee for ₹9,999+).
   - Click **Confirm COD Order**.
3. **Expected**:
   - Worker creates order with stock reservation first (`create-order`), then executes `POST /api/cod/confirm` inside an atomic transaction (`stock -= qty`, `status: "Confirmed"`, `paymentStatus: "cod_confirmed"`), creates Shiprocket shipment only after confirm, and sends Resend **COD Order Confirmed** email.

## 8. Pincode Not Serviceable
1. On `/checkout`, enter PIN `999999` or `000000` (or an unserviceable remote code returned empty by Shiprocket).
2. **Expected**:
   - PIN checker shows error alert: `"PIN 999999 is currently not serviceable by courier partners."`
   - Submit button is disabled; manual `POST /api/create-order` with `999999` also fails server-side with `400 Bad Request`.
