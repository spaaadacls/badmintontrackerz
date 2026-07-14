# Changelog

## 4.1.0 — Detailed deployment documentation

- Replaced the high-level setup notes with a click-by-click beginner deployment guide.
- Added exact Firebase Console navigation, environment-variable mapping and expected command results.
- Added a first-release acceptance checklist covering authentication, account isolation, skills, scoring, tactics, recovery and mobile behaviour.
- Added a dedicated Android/Google Cloud Shell deployment guide.
- Added a detailed GitHub Actions and secrets guide.
- Added error-by-error troubleshooting for Authentication, Firestore, Functions, Hosting, emulators, caching and CI.
- Expanded migration and custom-domain Google authentication instructions.
- Clarified that the safest first production hostname is `PROJECT_ID.firebaseapp.com` when the default `authDomain` is used.
- Updated package metadata and health-check version to 4.1.0; application features and data schema remain compatible with Version 4.0.

## 4.0.0 — Firebase full-stack edition

- Converted the local-first tracker to Firebase Authentication, Cloud Firestore, Hosting and Cloud Functions.
- Added UID-scoped data storage and Firestore Security Rules.
- Added offline Firestore persistence, JSON migration and GitHub workflows.
