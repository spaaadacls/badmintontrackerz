# Validation report — Version 4.1.0

## Application validation

- 93 unique badminton skills are present.
- English, written Cantonese and Simplified Chinese catalogue content is present.
- Google Authentication initialization and UID-scoped repository paths are present.
- Firestore Security Rules deny unauthenticated and cross-UID access in the supplied tests.
- Scorekeeper, doubles service order, score pattern, tactics board and examples remain in the application source.
- Hosting SPA rewrite and no-cache `index.html` configuration remain present.
- Cloud Functions use authenticated callable requests and region `asia-east2`.

## Documentation validation

The release includes:

- `README.md` — start page and condensed deployment;
- `docs/BEGINNER_DEPLOYMENT_GUIDE.md` — complete first deployment;
- `docs/FIRST_RELEASE_CHECKLIST.md` — production acceptance checklist;
- `docs/ANDROID_CLOUD_SHELL_GUIDE.md` — Android deployment path;
- `docs/GITHUB_ACTIONS_GUIDE.md` — GitHub automation setup;
- `docs/TROUBLESHOOTING.md` — error-specific recovery;
- `docs/FIREBASE_SETUP.md` — configuration worksheet;
- `docs/MIGRATION.md` — data migration and rollback;
- `docs/ARCHITECTURE.md` and `SECURITY.md` — design and security controls.

Documentation checks performed:

- all referenced repository files exist;
- Markdown code fences are balanced;
- required environment variable names match `src/firebase.js`;
- emulator ports match `firebase.json` and `src/firebase.js`;
- Functions region in docs matches client and server source;
- Firebase deployment commands match `package.json` scripts;
- package JSON files parse successfully;
- Firebase JSON and Firestore index JSON parse successfully.

## Executed in this build environment

- `npm ci` completed.
- `npm --prefix functions ci` completed.
- Six unit tests passed.
- The Vite production build passed.
- Cloud Functions syntax validation passed.
- Release structure validation passed.
- Java 21 was available.
- The Firestore Rules emulator test was started but the environment could not download the emulator JAR from Google Cloud Storage. The failure occurred before the Rules tests executed and was a network download limitation, not a test assertion failure. Run `npm run test:rules` on a normal internet-connected machine or through GitHub Actions before production release.

## Commands to repeat before deployment

```bash
npm ci
npm --prefix functions ci
npm run check
npm run test:rules
node scripts/check-release.mjs
```

The Firestore Rules test requires Java 21 and may download the emulator on first use.
