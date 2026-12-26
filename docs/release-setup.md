# Release setup: purchases and ads

Everything to do in Apple's, Google's and AdMob's consoles before readers
can buy gems and watch ads for real. Nothing here is a secret unless it says
so. Secret files and keys go **only** on the server (cPanel), never in chat
or git.

The API is `https://api.banorinc.com`.

---

## 1. App Store (iPhone)

### Agreements (in-app purchases don't work at all without these)
App Store Connect → **Business**: accept the **Paid Apps** agreement, and
add your **bank account** and **tax forms**. Status must show *Active*.

### Gem products
App Store Connect → your app → **Monetization → In-App Purchases → +** →
**Consumable**, four times. The **Product ID** must be exactly:

| Product ID | Reference name | Gems | Suggested price |
|---|---|---|---|
| `com.banorinc.elsewise.gems.small` | Handful of gems | 50 | $4.99 |
| `com.banorinc.elsewise.gems.medium` | Pouch of gems | 140 (120 + 20 bonus) | $9.99 |
| `com.banorinc.elsewise.gems.large` | Chest of gems | 350 (300 + 50 bonus) | $19.99 |
| `com.banorinc.elsewise.gems.mega` | Vault of gems | 950 (800 + 150 bonus) | $49.99 |

For each one, add a display name and description (for example "50 gems
to unlock premium choices and outfits"), a screenshot of the gem screen
(for review only), and set it to **Cleared for Sale**. With your first
app version, choose them under **In-App Purchases** so they're reviewed
together.

### Refunds
App Store Connect → your app → **App Information → App Store Server
Notifications**:
- **Production Server URL** and **Sandbox Server URL** (both):
  `https://api.banorinc.com/api/purchases/apple/notifications`
- Version: **Version 2**.

When Apple refunds someone, the server takes back those gems (only as many
as the reader still has, and never below zero) or locks a refunded story again.

### Server
Nothing to add. Apple's public root certificate is included in the upload,
and the app id (`6852210349`) is set. TestFlight purchases, purchases by
Apple's reviewers and live purchases are all accepted. Reviewers buy with
test accounts even on the live app, so leave it that way.

### Testing
Install from TestFlight and buy gems. TestFlight purchases are free and
the gems are real on that account.

---

## 2. Google Play (Android)

### Payments
Play Console → **Setup → Payments profile**: create or link your payments
profile and bank account. Check that Google supports payouts in your
country for your account type.

### Gem products
Play Console → your app → **Monetize with Play → Products → In-app
products → Create product**, four times, with the **same four Product IDs**,
names and gem amounts as above. **Activate** each one. (You must upload at
least one build that includes billing first; any testing-track build
works.)

### Service account (lets the server check purchases and refunds)
1. console.cloud.google.com → the same project as Google sign-in → **APIs &
   Services → Library** → enable **Google Play Android Developer API**.
2. **IAM & Admin → Service Accounts → Create**: name it `elsewise-play`. No
   roles needed. Open it → **Keys → Add key → JSON**. This file **is a secret**.
3. Play Console → **Users and permissions → Invite new users**: paste the
   service account's email. Under app permissions, add Elsewise with
   **View financial data** and **Manage orders and subscriptions**.
4. cPanel File Manager: upload the JSON to
   `api.banorinc.com/certs/google/play-service-account.json`.
5. cPanel → Setup Node.js App → Environment variables:
   `GOOGLE_SERVICE_ACCOUNT_FILE` = `./certs/google/play-service-account.json`
   → **Restart**.

It can take up to a day after step 3 before Google accepts the service
account. With it set up, the server checks Google Play for refunds every 6
hours and takes those gems back.

### Testing
Play Console → **Setup → License testing**: add your Google account. Test
purchases on a testing track are free.

---

## 3. AdMob (watch a video for free gems)

1. admob.google.com → **Apps → Add app** twice (iOS, then Android, linked
   to the store listings once they exist). Each app has an **App ID** like
   `ca-app-pub-1234567890123456~1234567890`.
2. In each app: **Ad units → Add → Rewarded**. Name it `Free gems`, reward
   `5 gems`. Each has an **Ad unit ID** like
   `ca-app-pub-1234567890123456/1234567890`.
3. In each rewarded ad unit: **Advanced settings → Server-side
   verification** → callback URL
   `https://api.banorinc.com/api/ads/ssv`. Gems are only given when Google
   confirms the reader really watched.
4. **Privacy & messaging**: create a **GDPR** message (Europe/UK readers)
   and an **IDFA explainer** message (iPhone). The app shows these before
   the first ad, and then Apple's "Allow tracking?" prompt.
5. Send Claude the two **App IDs** and two **Ad unit IDs**. They're public,
   not secrets. Claude puts the App IDs in `app.json`. You can also set them
   yourself:
   - app `.env`: `ADMOB_REWARDED_IOS=` and `ADMOB_REWARDED_ANDROID=` (the ad unit ids)
   - server env: `ADMOB_REWARDED_AD_UNITS=<ios unit id>,<android unit id>`

Until then, the app uses Google's test ads, which is what you want in TestFlight.

---

## 4. Before submitting for review

- App Store Connect → **App Privacy**: you collect **email address**
  (optional, from Apple/Google sign-in), **user ID** (Player ID), **purchase
  history**, and, through AdMob, **device ID**, **advertising data**,
  **product interaction** and **coarse location**. Mark ad-related data as
  used for **third-party advertising**.
- Play Console → **Data safety**: the same list.
- A **privacy policy** page and a **support** page (both linked in the
  listing).
- **Game Center**: tick it on the app version page.
- Server: `NODE_ENV=production` (Production in cPanel).
