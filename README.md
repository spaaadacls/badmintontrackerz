# Badminton Progress Tracker — Firebase Full-Stack Edition

A Firebase-hosted badminton skill/progression tracker with Google sign-in, cloud data synchronization, match scoring and an interactive tactics board.

## Start here

Use this order for the first deployment:

1. Read **Before you begin** below.
2. Follow [`docs/BEGINNER_DEPLOYMENT_GUIDE.md`](docs/BEGINNER_DEPLOYMENT_GUIDE.md) from Phase 1 to Phase 12.
3. Complete [`docs/FIRST_RELEASE_CHECKLIST.md`](docs/FIRST_RELEASE_CHECKLIST.md).
4. Add GitHub automation only after the manual deployment works.

Alternative guides:

- Deploy from an Android phone using Google Cloud Shell: [`docs/ANDROID_CLOUD_SHELL_GUIDE.md`](docs/ANDROID_CLOUD_SHELL_GUIDE.md)
- Configure GitHub Actions: [`docs/GITHUB_ACTIONS_GUIDE.md`](docs/GITHUB_ACTIONS_GUIDE.md)
- Diagnose common errors: [`docs/TROUBLESHOOTING.md`](docs/TROUBLESHOOTING.md)
- Migrate data from the Apps Script/local-storage edition: [`docs/MIGRATION.md`](docs/MIGRATION.md)

## Included features

- Mandatory Google sign-in through Firebase Authentication.
- Data separated by the signed-in user's Firebase UID.
- Self profiles and coach-managed student profiles.
- English, written Cantonese and Simplified Chinese.
- Men's/women's singles, men's/women's doubles and mixed-doubles role selection.
- 93 detailed skills with player rating, coach rating, target rating, notes and video references.
- Configurable scorekeeper:
  - best of 1, 3 or 5;
  - custom points per game;
  - win-by-two and score-cap settings;
  - singles or doubles;
  - server and receiver selection;
  - doubles service-court/order tracking;
  - rally-by-rally score pattern, runs and lead changes;
  - undo and saved match history.
- Interactive tactics board with draggable players, shuttle and drawing tools.
- Built-in doubles rotations and singles shot-selection examples.
- Firestore offline cache, browser recovery and JSON export/import.
- Cloud Functions for health checks, profile cleanup and complete account-data deletion.
- Firebase Hosting, Firestore Security Rules, tests and GitHub Actions.

## Architecture

```text
Browser / Firebase Hosting
  ├── Firebase Authentication — Google provider
  ├── Cloud Firestore — UID-scoped user data and offline synchronization
  ├── Cloud Functions — protected deletion and health operations
  └── Service worker — static application-shell recovery
```

Every user-owned record is below `users/{firebaseUid}`. Firestore Security Rules reject unauthenticated access and cross-account access.

## Before you begin

### Required accounts

You need:

- a Google account that can create or administer a Firebase project;
- a GitHub account only if you want to store the repository or use automatic deployment;
- a billing account for the **complete** deployment because Cloud Functions requires the Blaze plan.

### Required computer tools

For the normal desktop deployment path, install:

- Node.js 22;
- Git;
- a text editor such as Visual Studio Code;
- Java 21 only if you want to run the Firestore Rules emulator tests locally.

Verify the tools in a terminal:

```bash
node --version
npm --version
git --version
java -version
```

Expected:

- `node --version` starts with `v22`;
- `npm` and `git` return version numbers;
- `java -version` reports 21 when rules tests are required.

### Keep these names separate

Firebase uses several similar names:

| Name | Example | Where it is used |
|---|---|---|
| Project name | Badminton Tracker | Display name in Firebase Console |
| Project ID | `lewis-badminton-tracker` | URLs, `.firebaserc`, CLI and GitHub secret |
| Web app nickname | badminton-web | Internal label only |
| Hosting URLs | `https://PROJECT_ID.firebaseapp.com` | Address users open |
| Firebase UID | Generated automatically | Database ownership key |

The **Project ID** cannot be changed after project creation. Choose it carefully.

## Repository layout

```text
.
├── src/
│   ├── app.js                 User interface and application logic
│   ├── firebase.js            Firebase initialization and Google authentication
│   ├── repository.js          Firestore repository and cloud operations
│   ├── styles.css
│   └── data/catalog.json      93-skill multilingual catalogue
├── public/                    PWA manifest, icon, service worker and 404 page
├── functions/src/index.js     Callable Cloud Functions
├── tests/                     Unit and Firestore Rules tests
├── docs/                      Detailed setup and support guides
├── firestore.rules
├── firestore.indexes.json
├── firebase.json
├── .env.example
└── .github/workflows/         CI, Rules testing and production deployment
```

# Condensed first deployment

The full click-by-click instructions are in [`docs/BEGINNER_DEPLOYMENT_GUIDE.md`](docs/BEGINNER_DEPLOYMENT_GUIDE.md). The summary below assumes the Firebase Console setup is already complete.

## 1. Create local configuration

Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
Copy-Item .firebaserc.example .firebaserc
```

macOS/Linux:

```bash
cp .env.example .env.local
cp .firebaserc.example .firebaserc
```

Fill `.env.local` using the web app configuration from:

```text
Firebase Console → Project settings → General → Your apps → Web app
```

Use this structure:

```dotenv
VITE_FIREBASE_API_KEY=copy-apiKey-exactly
VITE_FIREBASE_AUTH_DOMAIN=YOUR_PROJECT_ID.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET=copy-storageBucket-exactly
VITE_FIREBASE_MESSAGING_SENDER_ID=copy-messagingSenderId-exactly
VITE_FIREBASE_APP_ID=copy-appId-exactly
VITE_FUNCTIONS_REGION=asia-east2
VITE_ALLOWED_EMAIL_DOMAIN=
VITE_RECAPTCHA_ENTERPRISE_SITE_KEY=
VITE_USE_FIREBASE_EMULATORS=false
```

Do not add quotes, commas or semicolons.

Replace `YOUR_FIREBASE_PROJECT_ID` in `.firebaserc`:

```json
{
  "projects": {
    "default": "YOUR_FIREBASE_PROJECT_ID"
  }
}
```

## 2. Install and test

From the repository root:

```bash
npm ci
npm --prefix functions ci
npm run check
```

For Firestore Rules tests, ensure Java 21 is installed, then run:

```bash
npm run test:rules
```

## 3. Sign in to Firebase CLI

The repository includes Firebase CLI as a development dependency, so use `npx`:

```bash
npx firebase-tools login
npx firebase-tools projects:list
npx firebase-tools use YOUR_FIREBASE_PROJECT_ID
```

## 4. Deploy in a safe order

```bash
npm run deploy:rules
npm run deploy:functions
npm run deploy:hosting
```

After the first successful deployment, routine releases can use:

```bash
npm run deploy
```

## 5. Open the reliable first URL

For the first test, use:

```text
https://YOUR_PROJECT_ID.firebaseapp.com
```

This hostname matches the default `VITE_FIREBASE_AUTH_DOMAIN` and is the least error-prone choice for popup-to-redirect Google login fallback.

Do not distribute the app until the account-isolation test in [`docs/FIRST_RELEASE_CHECKLIST.md`](docs/FIRST_RELEASE_CHECKLIST.md) passes.

# Firebase data model

```text
users/{uid}
users/{uid}/profiles/{profileId}
users/{uid}/ratings/{profileId__skillId}
users/{uid}/matches/{matchId}
users/{uid}/tactics/{tacticId}
users/{uid}/private/session
users/{uid}/private/preferences
users/{uid}/private/migration
```

Coach-created student profiles remain owned by the coach's account. They are not automatically shared with the student's separate Google account.

# Deployment choices

## Full deployment — recommended

Deploy Hosting, Authentication, Firestore and Functions. This preserves all features, including protected complete-account deletion.

Requirements:

- Firebase Blaze plan;
- Cloud Functions deployment succeeds;
- Functions region remains `asia-east2` unless both client and server configuration are intentionally changed.

## Temporary no-Functions deployment

You can test Authentication, Firestore and Hosting before enabling billing:

```bash
npm run deploy:rules
npm run deploy:hosting
```

Most tracker features work because normal records are written directly to Firestore and profile deletion has a client fallback. However, server health checks use a fallback and complete Firebase Authentication account deletion is unavailable until Functions are deployed. This is not the final recommended configuration.

# Updating the application

From the repository root:

```bash
git pull
npm ci
npm --prefix functions ci
npm run check
npm run deploy
```

After deployment:

1. Open the production URL in a private/incognito window.
2. Sign in.
3. Confirm the displayed version and basic saving.
4. Only then tell users to refresh.

Hosting sends `index.html` with no-cache headers while hashed JavaScript and CSS assets use long-lived immutable caching.

# Custom domain warning

Do not add a custom domain until Google login works on the default `firebaseapp.com` URL.

When using a custom domain or choosing the `web.app` hostname as the primary address, follow the exact Authentication steps in the detailed guide. The app can fall back to redirect login on phones; redirect login can fail when the page hostname and `authDomain` are configured inconsistently.

# Reliability safeguards

- Configuration errors are displayed instead of creating a blank page.
- Google popup sign-in falls back to redirect sign-in when popups are blocked or unsupported.
- Firestore persistent cache supports queued reads and writes during network interruptions.
- A UID-specific bootstrap cache provides startup recovery.
- In-progress matches and tactics boards are synchronized to Firestore and also preserved locally.
- Global JavaScript errors and rejected promises are shown in the status interface.
- Stable IDs make retries idempotent.
- Bulk writes are divided below Firestore batch limits.
- Profile deletion uses a callable function with a Firestore fallback.
- JSON export/import provides a portable backup.
- Hosting rewrites all application routes to `index.html` to avoid route-level 404 errors.
- A service worker provides application-shell recovery.

# Useful commands

```bash
npm run dev             # Local Vite server
npm test                # Unit tests
npm run test:rules      # Firestore Security Rules tests
npm run build           # Production build in dist/
npm run preview         # Preview the production build locally
npm run check           # Unit tests + production build
npm run emulators       # Auth, Firestore, Functions and Hosting emulators
npm run deploy          # Build and deploy all configured Firebase resources
npm run deploy:rules    # Firestore rules and indexes only
npm run deploy:functions
npm run deploy:hosting
node scripts/check-release.mjs
```

# Official references

- Firebase web setup: https://firebase.google.com/docs/web/setup
- Google sign-in: https://firebase.google.com/docs/auth/web/google-signin
- Redirect sign-in best practices: https://firebase.google.com/docs/auth/web/redirect-best-practices
- Firestore quickstart: https://firebase.google.com/docs/firestore/quickstart
- Firestore locations: https://firebase.google.com/docs/firestore/locations
- Firebase CLI: https://firebase.google.com/docs/cli
- Local Emulator Suite: https://firebase.google.com/docs/emulator-suite/install_and_configure
- Firebase Hosting: https://firebase.google.com/docs/hosting/quickstart
- Custom domains: https://firebase.google.com/docs/hosting/custom-domain
- Cloud Functions regions: https://firebase.google.com/docs/functions/locations
- Firebase pricing plans: https://firebase.google.com/docs/projects/billing/firebase-pricing-plans
