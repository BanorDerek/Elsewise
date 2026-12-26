# Gem shop website (Paystack)

Readers buy gems at **https://banorinc.com/elsewise** with card, bank
transfer or USSD. They type their **Player ID** (Settings → Your account in
the app), pick a pack, and pay on Paystack's own page. The gems land on
their account as soon as Paystack confirms the payment.

The app never mentions or links to the shop: Apple and Google don't allow
that. Tell readers about it on Instagram, WhatsApp, email and so on.

## Prices

`backend/shop.packs.json` (in Naira; gem counts match the in-app packs):

| Pack | Gems | Price |
|---|---|---|
| small | 50 | ₦2,500 |
| medium | 120 + 20 bonus | ₦5,000 |
| large | 300 + 50 bonus | ₦10,000 |
| mega | 800 + 150 bonus | ₦25,000 |

To change them, edit the file in the `api.banorinc.com` folder in cPanel
and **Restart** the Node app.

## Setting up Paystack

1. **Paystack dashboard → Settings → API Keys & Webhooks.**
2. Copy the **Test Secret Key** (`sk_test_…`). Don't paste it into a chat,
   an email or the code.
3. cPanel → **Setup Node.js App** → your API app → **Environment
   variables** → add `PAYSTACK_SECRET_KEY` = the key. **Restart**.
4. Back in Paystack, set **Test Webhook URL** to:
   ```
   https://api.banorinc.com/api/shop/paystack/webhook
   ```
   **Save.**
5. Try a purchase at banorinc.com/elsewise with Paystack's test card
   (`4084 0840 8408 4081`, any future date, CVV `408`, PIN `0000`, OTP
   `123456`). The gems should show in the app.
6. When Paystack has approved your business: swap in the **Live Secret
   Key** (`sk_live_…`), set the **Live Webhook URL** to the same address,
   and **Restart**.
7. To take foreign cards too, turn on international payments in the
   Paystack dashboard.

The public key (`pk_…`) isn't needed: the server starts every payment.

## How it stays safe

- Gems are added only after the server asks Paystack directly whether the
  payment succeeded **for the full amount**. Neither the browser nor the
  webhook message is trusted on its own.
- Each payment adds gems once, however many times Paystack retries.
- Webhooks without Paystack's signature are refused.
- If the webhook never arrives, the buyer's page checks when they come back.
