# Accounts: setup

Readers start as **guests**: no sign-in needed. In **Settings → Your account**
they can link **Apple**, **Google** or **Game Center** so their stories and
gems are never lost. On a new phone, signing in with the same one loads
everything back (gems, unlocked stories, paid choices and outfits, story
progress, and their settings).

Every reader also has a **Player ID** (like `K7QM-3XPA`). It never changes. They
give it to support, and type it into the gem shop website.

Once linked, progress is saved to the server when the app goes to the
background and after each chapter. Guests aren't saved to the server (their
gems and purchases are, on their guest account).

**Delete account** (also in Settings) removes the player and everything they
own, on every phone. Apple and Google both require this inside the app.

## 1. Apple (Sign in with Apple + Game Center)

The app already has both permissions (`ios/Elsewise/Elsewise.entitlements`).
In Xcode → **Signing & Capabilities**, check that **Sign in with Apple** and
**Game Center** are listed. With automatic signing, Xcode switches them on for
your app id the next time it builds.

**Required by Apple: revoking Sign in with Apple when someone deletes their account.**

1. developer.apple.com → **Certificates, IDs & Profiles → Keys → +**.
2. Name it `Elsewise Sign in with Apple`, tick **Sign in with Apple**, click
   **Configure**, choose the `com.banorinc.elsewise` app id, **Save**,
   **Continue**, **Register**.
3. **Download** the `.p8` file (you can only download it once) and note the
   **Key ID**.
4. In cPanel File Manager, put the file at
   `api.banorinc.com/certs/apple/signin-key.p8`.
5. In **Setup Node.js App → Environment variables**, add:
   - `APPLE_TEAM_ID` = `95JMA8S643`
   - `APPLE_SIGNIN_KEY_ID` = the Key ID
   - `APPLE_SIGNIN_KEY_FILE` = `./certs/apple/signin-key.p8`

   then **Restart**.

**Game Center:** before you submit the app for review, tick **Game Center** on
the app version page in App Store Connect. It already works in TestFlight.

## 2. Google

1. console.cloud.google.com → create a project called `Elsewise` (or use an
   existing one).
2. **APIs & Services → OAuth consent screen**: External; app name `Elsewise`;
   your support email; your privacy policy link. Publish it.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**,
   three times:
   - **iOS**: bundle id `com.banorinc.elsewise`.
   - **Android**: package `com.banorinc.elsewise` and the **SHA-1** of your
     signing key. Make one Android client for your upload key, and another
     for the **app signing key** shown in Play Console → *Test and release →
     App integrity*.
   - **Web application**: no settings needed. Android signs in through this
     one.
4. The app's `.env` file (on your Mac):
   ```
   GOOGLE_WEB_CLIENT_ID=<the Web client id>
   GOOGLE_IOS_CLIENT_ID=<the iOS client id>
   ```
5. The server's environment variables (cPanel), then **Restart**:
   ```
   GOOGLE_SIGNIN_CLIENT_IDS=<the iOS client id>,<the Web client id>
   ```
6. iPhone only: Google needs the app to answer a special link. Send Claude
   the iOS client id (it's public, not a secret) to add it, or in Xcode →
   **Info → URL Types → +** set **URL Schemes** to the *reversed* iOS client
   id (`com.googleusercontent.apps.<the part before .apps>`).

"Continue with Google" only shows once the ids are set.

## 3. Android

Sign in with Apple and Game Center are iPhone-only. Android readers link
**Google**.

## Testing on your own

With `AUTH_DEV_SIGNIN=true` and `NODE_ENV=development`, the server accepts a
fake `dev` sign-in, for the tests in `backend/test/accounts.smoke.test.ts`.
It's ignored in production.
