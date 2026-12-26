# Running the Elsewise backend on Namecheap

The API and its Postgres database both live on your Namecheap shared hosting,
at `https://api.banorinc.com`. No Redis is needed on one server.

Keep every password and key out of chat and out of git. They only go into
cPanel's environment variables.

## 1. Create the database (once)

1. cPanel → **PostgreSQL Databases**.
2. Under **Create New Database**, type `elsewise` and click **Create Database**.
   cPanel adds your username in front, e.g. `banorinc_elsewise`. Write down the full name.
3. Under **Add New User**, create a user (e.g. `elsewise`) with a long password.
   Again cPanel adds the prefix, e.g. `banorinc_elsewise`.
4. Under **Add User To Database**, pick that user and that database and click **Submit**.

Your server runs PostgreSQL 10. That's fine: the migrations include a
fallback for the one Postgres 13 feature they use.

## 2. Make the upload on your Mac

```
cd ~/Elsewise
```
```
git pull
```
```
npm run stories:export
```
```
cd backend
```
```
npm install
```
```
npm run package
```

That makes `backend/elsewise-api.zip` (the compiled API, the migrations, the stories and their starting catalog settings).

Make a JWT secret and keep the window open, you'll paste it in step 4:

```
openssl rand -hex 32
```

## 3. Upload it

1. cPanel → **File Manager**. In your home folder (not inside `public_html`),
   click **+ Folder** and make `elsewise-api`.
2. Open `elsewise-api`, click **Upload**, and upload `elsewise-api.zip`.
3. Back in File Manager, right-click the zip → **Extract** → into `/elsewise-api`.
   You should now see `dist`, `migrations`, `stories` and `package.json` there.

## 4. Create the Node app (once)

cPanel → **Setup Node.js App** → **Create Application**:

| Field | Value |
|---|---|
| Node.js version | The highest offered (20 or newer) |
| Application mode | Production |
| Application root | `elsewise-api` |
| Application URL | `api.banorinc.com` |
| Application startup file | `dist/app.js` |

Under **Environment variables**, click **Add Variable** for each:

| Name | Value |
|---|---|
| `NODE_ENV` | `production` |
| `AUTO_MIGRATE` | `true` |
| `DB_HOST` | `localhost` |
| `DB_PORT` | `5432` |
| `DB_NAME` | your full database name, e.g. `banorinc_elsewise` |
| `DB_USER` | your full database user |
| `DB_PASSWORD` | that user's password |
| `JWT_SECRET` | the value `openssl rand -hex 32` printed |

Leave `REDIS_HOST` out. The store-purchase and AdMob settings from
`backend/.env.example` go here too once you're ready for real purchases and ads.

Click **Create**. Then, on the app's page, click **Run NPM Install**, wait for
it to finish, and click **Restart**.

## 5. Turn on HTTPS

cPanel → **SSL/TLS Status** (or **Namecheap SSL**): make sure `api.banorinc.com`
has a certificate. If it doesn't, select it and click **Run AutoSSL**.

## 6. Check it

Open https://api.banorinc.com/health in a browser. You should see:

```
{"status":"ok", ... "cache":"memory"}
```

If you see an error page instead, open the app in **Setup Node.js App**; the
log file is listed there. The usual cause is a wrong `DB_` value.

## 7. Point the app at it

In `~/Elsewise/.env`, set:

```
API_URL=https://api.banorinc.com/api
```

Then rebuild the app (Xcode, or `npx react-native run-ios`), because `.env`
values are baked in at build time.

## Updating the backend later

1. On your Mac: `cd ~/Elsewise`, `git pull`, `npm run stories:export`, `cd backend`, `npm install`, `npm run package`.
2. Upload the new `elsewise-api.zip` into `elsewise-api` and extract it, replacing the old files.
3. In **Setup Node.js App**, click **Run NPM Install** (only needed if dependencies changed), then **Restart**.

New migrations run by themselves on restart, because `AUTO_MIGRATE` is `true`.
Run `npm run stories:export` every time a story changes, so the server knows the
real gem prices.

## Accounts

Readers start as guests and can link Apple, Google or Game Center. The keys
and ids the server needs for that are in [accounts-setup.md](accounts-setup.md).

## Gem shop website

Paystack setup, prices and webhook: [gem-shop.md](gem-shop.md).

## Stories: how they reach readers

- Every story in the repo goes up with each deploy. On restart the server
  publishes a new version of any story whose text changed, and readers' apps
  download it in the background.
- A brand-new story arrives **hidden** and **free**. Release it, set it to
  free or paid and set its price in the dashboard (or, until the dashboard is
  in, with SQL in phpPgAdmin).
- Deploys never change a story's group, price, order or visibility after it
  first arrives. `backend/catalog.defaults.json` only sets where a story starts.
- Owambe Season Part 1 is built into the app. Every other story, Part 2
  included, starts free (for beta testers). Make any of them paid in the dashboard.

### Selling a story for real money (not used yet)

Paid stories are unlocked with gems, and readers buy gems with real money, so
no story needs its own store product. If you ever want a "Buy for $X" button
on one story, create a **non-consumable** product
(App Store Connect) / **one-time product** (Google Play Console) with the
story's product id, e.g. `com.banorinc.elsewise.story.owambe_season_2`, then
set that id on the story. The button appears only on stories that have one.
Story product ids must start with `com.banorinc.elsewise.story.`. Readers who
reinstall or change phones get their stories back with **Settings → Restore
purchases**.

## When you outgrow it

Everything here is standard Postgres. To move to a bigger host (Supabase,
Railway, AWS), copy the database across and change the `DB_` settings. When you
run more than one server, add Redis and set `REDIS_HOST`.
