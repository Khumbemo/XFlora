# Publishing XFlora to the App Store and Google Play

XFlora is a web app (React + Vite) wrapped as native apps with [Capacitor](https://capacitorjs.com).
The `android/` and `ios/` folders are real native projects that load the built web app from `dist/`.

## Before the first release

1. **Choose the app ID.** It is set to `com.xflora.planner` in `capacitor.config.json`.
   It must be unique in both stores and **cannot be changed after the first upload**.
   Change it now if you own a domain, for example `com.yourfarm.xflora`, then run `npx cap sync`.
2. **Developer accounts**
   - Google Play Console: one-time fee, https://play.google.com/console
   - Apple Developer Program: yearly fee, https://developer.apple.com/programs
3. **Privacy policy URL.** Both stores require one. XFlora stores data on the device; say so, and
   mention the optional services it calls: Pl@ntNet (photo ID), Open-Meteo (weather) and Supabase (accounts, gallery).
4. **Store graphics**
   - App icon: `public/icon-1024.png` (1024×1024, no transparency).
   - Screenshots: phone and tablet sizes for each store.

## Everyday commands

| Command | What it does |
|---|---|
| `npm run app:sync` | Build the web app and copy it into both native projects |
| `npm run app:android` | Build, sync and open Android Studio |
| `npm run app:ios` | Build, sync and open Xcode (Mac only) |

Run `app:sync` after every change to the web app, before building a native release.

## Android (works on this Windows PC)

1. `npm run app:android` opens the project in Android Studio.
2. Raise the version in `android/app/build.gradle`: `versionCode` (+1 every upload) and `versionName` (e.g. `1.0.1`).
3. **Build ▸ Generate Signed App Bundle** ▸ Android App Bundle ▸ create a new upload key.
   Keep the `.jks` file and its passwords safe and private: you need the same key for every update.
   Never commit it (it is in `.gitignore`).
4. Upload the `.aab` file in Play Console ▸ your app ▸ Production (or Internal testing first).

## iOS (needs a Mac with Xcode)

1. Copy or clone the project onto the Mac and run `npm install`.
2. `npx cap sync ios` (this also finishes the iOS setup that Windows could not do).
3. `npm run app:ios` opens Xcode.
4. In Xcode ▸ App target ▸ Signing & Capabilities: pick your team; the bundle ID must match the app ID.
5. Set Version and Build number, choose **Any iOS Device**, then **Product ▸ Archive** ▸ Distribute App ▸ App Store Connect.
6. Finish the listing in App Store Connect and submit for review.

## Icons and splash screens

Sources are in `assets/`. After changing them, regenerate the native files:

```
npx capacitor-assets generate --android --ios
```

## Notes

- Phone and tablet layouts, notches, landscape and safe areas are handled in `src/styles.css`.
- The offline service worker runs only in browsers; the store apps ship their files inside the app.
- The camera button in Identify uses the system photo picker, which works in both apps without extra permissions.
