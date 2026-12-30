# RenewWise – version 2.0 (Phase 2: global and offline reliability)

An offline-first web app (PWA) that tracks subscriptions, licences and renewals and reminds you before they expire. An Ndu Apps product. App ID for the future Play Store build: `com.nduapps.renewwise`.

The full step-by-step setup is in the Word guide that came with this zip. In short:

1. Create a Firebase project, turn on Google sign-in and create a Firestore database.
2. Paste the rules from `firestore.rules` into Firestore > Rules and publish.
3. Register a Web app in Firebase and paste its config into `firebase-config.js`.
4. Upload everything in this folder to a GitHub repository and turn on GitHub Pages.
5. Add your GitHub Pages domain to Firebase Authentication > Settings > Authorised domains.
6. Open the app, sign in, then in Firestore change your `users/{uid}` document's `plan` to `owner`.
7. Create an Apps Script project with the files in `apps-script/`, set `PROJECT_ID`, run `testDigest`, then `createDailyTrigger`.

## New in Phase 2

- Home-currency totals with daily exchange rates (open.er-api.com) and your own rates as override
- 12 languages (English and French in `js/i18n.js`, the others in `js/lang/`), country, time zone and date format settings
- Templates: country-specific (vehicle papers etc.) and popular services
- Free-trial tracking (reminder 2 days before it converts), price-change log, cancel/manage link
- Calendar: per-item .ics file, Google Calendar link, export all to .ics
- App lock PIN (per device), CSV export
- Push notifications through Firebase Cloud Messaging, sent by the Apps Script job

Upgrading from Phase 1: follow the Phase 2 upgrade guide (upload files, publish new rules, add VAPID key, update Apps Script).

## Files

| File | What it does |
| --- | --- |
| index.html, styles.css | Screens and styling (mobile-first, light/dark) |
| js/app.js | Screens, buttons, forms |
| js/db.js | All Firestore reads and writes (offline-first) |
| js/dates.js | Due dates, cycles, reminder dates |
| js/auth.js | Sign-in/out, account deletion (native version added in Phase 3) |
| js/notify.js | Device notifications (native version added in Phase 3) |
| js/platform.js | Web or Android detection |
| js/firebase-init.js | Starts Firebase with offline storage |
| firebase-config.js | Your Firebase settings and app defaults |
| vendor/ | Firebase SDK 10.14.1 (app, auth, firestore, messaging), stored locally |
| sw.js, manifest.json, icons/ | Install to home screen, open offline |
| privacy.html, delete-account.html | Play Store-required pages |
| firestore.rules | Security rules |
| js/i18n.js | Screen text in English and French, and the language functions |
| js/lang/ | Screen text in the other ten languages |
| js/presets.js | Templates |
| js/countries.js | Every country with its currency and time zones; guesses the country of a new user |
| js/importer.js | Reads Excel and CSV files for Import in Settings |
| js/currency.js | Exchange rates and conversion |
| js/files.js | Calendar (.ics), Google Calendar link, CSV |
| js/lock.js | App lock PIN |
| js/push.js | Push notification registration |
| apps-script/ | Daily push notifications. No emails |

## Updating the app later

Change `CACHE_VERSION` in `sw.js` (e.g. `renewwise-v1.0.1`) every time you upload changed files, so installed copies refresh.

## Play Store readiness

Paths are relative, Firebase is bundled locally, sign-in and notifications sit behind `auth.js` and `notify.js`, and the service worker is skipped inside a native wrapper. Phase 3 adds Capacitor, native Google sign-in and local notifications without changing the rest of the code.
