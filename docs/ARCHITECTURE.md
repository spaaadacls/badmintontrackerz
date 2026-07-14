# Architecture

## Authentication boundary

Firebase Authentication's Google provider supplies a stable UID. The client never uses an email address as the database key. Email and display name are presentation metadata only.

## Data ownership

All client-readable documents are descendants of `users/{uid}`. Firestore Rules compare the path UID with `request.auth.uid`. A user can therefore access only his or her own root document and nested records.

Coach-managed student profiles are records inside the coach's UID namespace. This avoids accidental disclosure and keeps the first release's ownership model simple.

## Front end

The front end is a Vite-built, framework-free JavaScript application. The original tracker's complete feature logic is retained in `src/app.js`; Firebase-specific concerns are separated into:

- `src/firebase.js`: initialization, Google authentication, optional App Check and emulator connection.
- `src/repository.js`: validation, Firestore reads/writes, batches, callable functions and backup replacement.
- `src/data/catalog.json`: multilingual skill catalogue.

## Backend

Most CRUD operations use the Firebase Web SDK directly and are authorized by Firestore Rules. Cloud Functions are reserved for operations that benefit from server authority:

- `healthCheck`: authenticated backend and version check.
- `deleteProfileData`: removes profile-related records in server-side batches.
- `deleteMyAccount`: removes all tracker data and the Firebase Authentication user after explicit confirmation.

The client includes a Rules-authorized fallback for profile deletion so that a transient function failure does not block normal use.

## Offline and recovery model

1. Firestore persistent cache handles cloud documents and queued writes.
2. A UID-specific local bootstrap cache prevents an empty screen when a cached cloud query cannot complete.
3. A UID-specific session cache preserves unsaved ratings, current scorekeeper state and tactics-board state.
4. The session is also written to `users/{uid}/private/session` after a debounce.
5. JSON export/import provides independent portable recovery.

## Deployment

Firebase Hosting serves the `dist` directory. All routes rewrite to `index.html`, eliminating route-level 404s. Hashed assets receive immutable one-year caching; `index.html` is no-cache so new releases are detected immediately.
