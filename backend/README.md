# Elsewise API

Node + Express + Postgres, with optional Redis. Holds player accounts, the gem balance,
verified store purchases and synced progress.

To run it on Namecheap shared hosting (api.banorinc.com), follow
[docs/backend-namecheap.md](../docs/backend-namecheap.md).

## Run it locally

```bash
cp .env.example .env
npm install
npm run migrate
npm run seed
npm run dev
```

Before `seed`, export the stories from the app folder with
`npm run stories:export`. That writes `backend/stories/<id>.json`, which the
server uses to price premium choices and check chapter endings.

## Stories

The app ships with Owambe Season Part 1 and downloads every other story from
here. `GET /api/catalog` lists published stories (group `builtin`, `free` or
`paid`, version, price, and whether this reader owns it).
`GET /api/catalog/:id/content` returns the newest version, for paid stories
only to readers who unlocked them. `POST /api/catalog/:id/unlock` unlocks with
gems; `POST /api/catalog/purchase` unlocks with a verified store purchase (and
restores one). On every start with `AUTO_MIGRATE=true`, stories whose text
changed get a new published version; group, price and visibility are never
overwritten. See `catalog.defaults.json` for where a new story starts.

## How gems work

- New players sign in anonymously with their install id (`POST /api/auth/device`) and start with 100 gems.
- **Only the server adds gems:** the daily reward, a reward the first time a player reaches each ending, and verified store purchases. There is no "earn" endpoint.
- **Spending:** the app sends the story, scene and choice, and the server looks up the price in the story file. Every spend carries an idempotency key, so a retry is never charged twice. Spends made offline are queued in the app and sent to `POST /api/gems/sync`.
- A balance can never go below zero. That is enforced inside a database transaction.

| Route | What it does |
|---|---|
| `POST /api/auth/device` | Anonymous sign-in, creating the account the first time |
| `GET /api/gems/balance` | Current balance |
| `POST /api/gems/spend` | Pay for one premium choice |
| `POST /api/gems/sync` | Apply queued offline spends and return the balance |
| `POST /api/gems/chapter-reward` | +10 gems the first time a player reaches each ending |
| `POST /api/gems/daily` | +5 gems once per UTC day |
| `POST /api/purchases/gems` | Verify a store purchase and credit the gems once |

## In-app purchases

Step-by-step for the consoles: [../docs/release-setup.md](../docs/release-setup.md).

1. Create four **consumable** products with these exact ids in App Store Connect and in the Play Console. The gem amounts live in `src/utils/constants.ts` (`GEM_PRODUCTS`).
   - `com.banorinc.elsewise.gems.small`: 50 gems
   - `com.banorinc.elsewise.gems.medium`: 120 + 20 bonus
   - `com.banorinc.elsewise.gems.large`: 300 + 50 bonus
   - `com.banorinc.elsewise.gems.mega`: 800 + 150 bonus
2. **iOS:** Apple's root certificate (`certs/apple/AppleRootCA-G3.cer`) and the app id are included. Sandbox (TestFlight and Apple's reviewers) and Production purchases are both accepted. Set the App Store Server Notifications URL to `/api/purchases/apple/notifications` so refunds take gems back.
3. **Android:** (also checks Google Play for refunds every 6 hours) create a Google Cloud service account, give it access in Play Console → Users and permissions, and enable the Google Play Android Developer API. Save its JSON key and point `GOOGLE_SERVICE_ACCOUNT_FILE` at it. Never commit the key.
4. **Local testing without a store:** set `IAP_DEV_PURCHASES=true` here, and `DEV_PURCHASES=true` in the app's `.env`. The server always refuses dev purchases when `NODE_ENV=production`.

## Tests

With the server running against a real Postgres and Redis, and `IAP_DEV_PURCHASES=true`:

```bash
BASE_URL=http://localhost:3000/api npm run test:smoke
```
