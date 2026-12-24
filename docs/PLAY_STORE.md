# Google Play release

Version 1.0.0 (versionCode 7), app id `sg.catapultmathathletes.app`, channel `production`. No developer tools in any build.
**The backend must have `changeGrade` before this version reaches students.**

## Build

```bash
node scripts/android-key.mjs && node scripts/android-key.mjs --write-gradle-props
cd apps/mobile && export ANDROID_HOME=/root/android-sdk EXPO_PUBLIC_APP_ENV=production   # + the ids below
npx expo prebuild --platform android --no-install --clean
cd android && ./gradlew bundleRelease --no-daemon -PreactNativeArchitectures=arm64-v8a,armeabi-v7a
cd ../../.. && node scripts/android-key.mjs --remove-gradle-props
```

Output: `apps/mobile/android/app/build/outputs/bundle/release/app-release.aab`. Raise `versionCode` for every upload.

| Env var | Needed for | Without it |
|---|---|---|
| `EXPO_PUBLIC_ADMOB_ANDROID_APP_ID`, `EXPO_PUBLIC_ADMOB_BANNER_ANDROID`, `EXPO_PUBLIC_ADMOB_REWARDED_ANDROID` | ads | no ads, no "watch an ad" button |
| `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY` | subscription | subscription hidden |

These ids are public, not secrets. Set them in the EAS `production` environment too, before running `publish-production.yml`.

## Only the owner can do

1. **Play Console account** (fee, identity check). New personal accounts may need a closed test first: check the current rule in the Console.
2. **App signing:** when creating the app choose to use our existing release key, or let Google make one and then add Google's
   *App signing key* SHA-1 to the Android app in Firebase project **primary-math-sg**. Otherwise Google sign-in fails in the Play version.
3. **Store pages:** fill `{{BUSINESS_NAME}}`, `{{CONTACT_EMAIL}}`, `{{DATE}}` in `apps/mobile/web-pages/*.html` and have them read (drafts, not legal
   advice). A page with a placeholder is not published. URLs: `https://catapult-mathletes.web.app/privacy.html`, `/terms.html`, `/delete-account.html`.
4. **AdMob** app + banner + rewarded unit; **RevenueCat** + a Play subscription (entitlement `unlimited`).
5. **Listing:** name, descriptions, 512×512 icon, 1024×500 feature graphic, phone screenshots.

## Console forms (what is true for this app)

- **Target age:** 6–8 and 9–12, so the Families policy applies. AD_ID and AdServices permissions are blocked; ads are child-directed, non-personalised, rated G.
- **Contains ads:** yes once AdMob ids are in the build, else no. **In-app purchases:** yes once the subscription is live.
- **App access:** reviewers need a test login (email + password).
- **Data safety:** collected: name, email, school and level, app activity (answers, stars), purchase status; with ads, AdMob's own disclosures too.
  Encrypted in transit: yes. Deletion: in the app and `/delete-account.html`. Not sold.
- **Visible to others:** names, schools and cats on the leaderboard (names checked for rude words, links and numbers); no chat.
