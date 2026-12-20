# Rewarded ads: setup

Players can watch a short video for free gems (5 per video, 5 videos a day by
default) from the gem store. It works on iPhone and Android with AdMob.

**How the gems are given:** the app never adds them itself. When a player
finishes a video, Google calls the backend at `/api/ads/ssv` with a signed
message. The backend checks Google's signature and the daily limit, then adds
the gems through the ledger (once per ad). The app refreshes its balance.

## While developing

Development builds always show Google's **test ads**. Test ads never send
Google's callback, so for gems to arrive while testing:

1. In the app's `.env`: `DEV_AD_REWARDS=true`
2. In the backend's `.env`: `ADS_DEV_REWARDS=true` (it's refused in production)

After adding the library, rebuild the iOS app once:

```
cd ios
pod install
cd ..
```

Then press ▶ Play in Xcode as usual.

## Going live

1. **Create an AdMob account** at admob.google.com and add the app (once for
   iOS, once for Android).
2. **Put your real app ids in `app.json`** under `react-native-google-mobile-ads`
   (`ios_app_id` and `android_app_id`). The ones there now are Google's test ids.
   Rebuild after changing them.
3. **Create a "Rewarded" ad unit** for each platform. Reward amount: 5, reward
   item: gems (the backend decides the real amount, so this is only a label).
4. **Turn on server-side verification** for each ad unit: Ad unit → Advanced
   settings → Server-side verification → callback URL
   `https://<your-api-domain>/api/ads/ssv`. Use "Verify URL" to test it.
5. **App `.env`:** `ADMOB_REWARDED_IOS=ca-app-pub-…/…` and
   `ADMOB_REWARDED_ANDROID=ca-app-pub-…/…`
6. **Backend `.env`:** `ADMOB_REWARDED_AD_UNITS=` both ad unit ids, comma
   separated. Optional: `ADS_REWARD_GEMS` (default 5) and `ADS_DAILY_LIMIT`
   (default 5).
7. **Consent messages:** in AdMob → Privacy & messaging, create
   - a **European regulations** message (UK and EU players), and
   - an **IDFA explainer** message (iPhone). It shows just before Apple's
     "Allow tracking?" prompt.

   The app shows these automatically the first time a player taps the video
   button. In the UK/EU, Settings gets an "Ad privacy choices" button.
8. **App Store Connect → App Privacy:** declare that the app collects data for
   third-party advertising (device ID, advertising data, usage data, coarse
   location), and that it's used for tracking if players allow it.
9. **Google Play Console → Data safety and Ads:** say the app contains ads and
   collects the advertising ID.
10. Never tap your own live ads. To test on your own phone with real ad units,
    add it as a test device in AdMob (Settings → Test devices).
