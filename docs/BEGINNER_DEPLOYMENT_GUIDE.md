# Beginner deployment guide

This guide starts from the ZIP file and ends with a working production Firebase URL. Complete each phase in order. Do not skip the validation boxes.

## Phase 1 — Prepare the repository

### 1.1 Extract the ZIP

Extract the package to a normal local folder, for example:

```text
Windows: C:\Projects\badminton-progress-tracker
macOS:   /Users/your-name/Projects/badminton-progress-tracker
```

Avoid placing the project inside a temporary downloads preview, a cloud-synchronization conflict folder or a path containing unusual symbols.

### 1.2 Open a terminal in the repository root

The correct folder contains all of these files:

```text
package.json
firebase.json
firestore.rules
index.html
src/
functions/
```

Windows Explorer:

1. Open the extracted folder.
2. Click the address bar.
3. Type `powershell`.
4. Press Enter.

Visual Studio Code:

1. Select **File → Open Folder**.
2. Select the extracted repository folder.
3. Select **Terminal → New Terminal**.

Confirm the current folder:

Windows PowerShell:

```powershell
Get-Location
Get-ChildItem
```

macOS/Linux:

```bash
pwd
ls
```

Do not continue if `package.json` is not listed.

## Phase 2 — Verify software

Run:

```bash
node --version
npm --version
git --version
```

Required result:

- Node starts with `v22`;
- npm returns a version;
- Git returns a version.

For Firestore Rules tests also run:

```bash
java -version
```

Use Java 21. The Firebase Firestore emulator is moving to Java 21, so using Java 21 avoids a near-term compatibility problem.

### Common problem: wrong Node version

If Node is older than 22, install Node 22, close every terminal window, open a new terminal and rerun `node --version`.

## Phase 3 — Create the Firebase project

1. Open https://console.firebase.google.com/.
2. Sign in using the Google account that should own the Firebase project.
3. Select **Create a project** or **Add project**.
4. Enter a display name, for example `Badminton Progress Tracker`.
5. Review the generated **Project ID**.
6. Change the Project ID now if necessary. It cannot be changed later.
7. Google Analytics is optional. It is not required by this application.
8. Select **Create project**.
9. Wait until Firebase reports that the project is ready.
10. Select **Continue**.

Write down the Project ID:

```text
MY FIREBASE PROJECT ID: ______________________________
```

Do not use the display name in terminal commands. Use the Project ID.

## Phase 4 — Enable billing for complete features

The complete application deploys Cloud Functions. Cloud Functions requires the Blaze plan.

1. In Firebase Console, locate the current plan indicator near the bottom-left area.
2. Select **Upgrade**.
3. Choose **Blaze — Pay as you go**.
4. Link an existing Google Cloud billing account or create one.
5. Complete the payment-profile steps.
6. Return to the Firebase project and confirm the plan shows **Blaze**.

Recommended cost safeguard:

1. Open Google Cloud Console for the same project.
2. Go to **Billing → Budgets & alerts**.
3. Select **Create budget**.
4. Choose a small initial monthly amount appropriate to your testing.
5. Add alerts such as 50%, 90% and 100%.

A budget alert warns you; it does not automatically stop usage.

You may postpone billing and deploy only Hosting plus Firestore Rules for a temporary test. The final full deployment should include Functions.

## Phase 5 — Register the web app

1. In Firebase Console, open **Project Overview**.
2. Select the Web icon `</>`.
3. Enter an app nickname, for example `badminton-web`.
4. The nickname is only an internal label.
5. You may tick the Hosting option, but this repository already contains Hosting configuration.
6. Select **Register app**.
7. Firebase displays a configuration object similar to:

```javascript
const firebaseConfig = {
  apiKey: "...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.firebasestorage.app",
  messagingSenderId: "...",
  appId: "..."
};
```

8. Keep this screen open or copy the values to a temporary private note.
9. Do not paste the surrounding JavaScript into `.env.local`; only copy the values.

You can reopen the configuration later at:

```text
Project settings → General → Your apps → select the Web app → SDK setup and configuration → Config
```

## Phase 6 — Enable Google Authentication

1. In Firebase Console, open **Authentication**. Depending on the Console layout it may appear under **Build** or **Security**.
2. Select **Get started**.
3. Open **Sign-in method** or **Sign-in providers**.
4. Select **Google**.
5. Turn **Enable** on.
6. Select a **Project support email**.
7. Select **Save**.

Now check authorized domains:

1. Open **Authentication → Settings → Authorized domains**.
2. Confirm the following are present:

```text
localhost
YOUR_PROJECT_ID.firebaseapp.com
YOUR_PROJECT_ID.web.app
```

3. Add a missing hostname using **Add domain**.
4. Enter only the hostname. Do not include `https://`, slashes or paths.

Example:

```text
Correct:   lewis-badminton.firebaseapp.com
Incorrect: https://lewis-badminton.firebaseapp.com/
```

## Phase 7 — Create Cloud Firestore

1. In Firebase Console, open **Firestore Database**.
2. Select **Create database**.
3. Select **Standard edition / Native mode** if asked.
4. Select **Production mode**.
5. Choose the database location.

This repository uses Cloud Functions region `asia-east2`, which is Hong Kong. For a Hong Kong-focused deployment, choose Firestore region `asia-east2` where available. Keeping Firestore and Functions in the same region reduces latency and cross-region traffic.

Important:

- the Firestore location cannot be changed later without migration;
- do not select a random region merely to continue quickly;
- do not change to test-mode rules. The repository contains secure UID-scoped rules.

6. Select **Enable** or **Create**.
7. Wait until the Firestore data page opens.
8. It is normal for the database to be empty.

## Phase 8 — Create local configuration files

Return to the terminal in the repository root.

### 8.1 Create `.env.local`

Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

macOS/Linux:

```bash
cp .env.example .env.local
```

Open `.env.local` in your editor.

Copy each value from the Firebase web configuration:

| Firebase config field | Environment variable |
|---|---|
| `apiKey` | `VITE_FIREBASE_API_KEY` |
| `authDomain` | `VITE_FIREBASE_AUTH_DOMAIN` |
| `projectId` | `VITE_FIREBASE_PROJECT_ID` |
| `storageBucket` | `VITE_FIREBASE_STORAGE_BUCKET` |
| `messagingSenderId` | `VITE_FIREBASE_MESSAGING_SENDER_ID` |
| `appId` | `VITE_FIREBASE_APP_ID` |

Use this exact format:

```dotenv
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=YOUR_PROJECT_ID.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET=COPY_THE_EXACT_FIREBASE_VALUE
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:1234567890:web:abcdef
VITE_FUNCTIONS_REGION=asia-east2
VITE_ALLOWED_EMAIL_DOMAIN=
VITE_RECAPTCHA_ENTERPRISE_SITE_KEY=
VITE_USE_FIREBASE_EMULATORS=false
```

Rules:

- do not put values in quotation marks;
- do not add commas or semicolons;
- do not place spaces around `=`;
- copy `storageBucket` exactly; older and newer projects can use different suffixes;
- keep `VITE_USE_FIREBASE_EMULATORS=false` for production.

Optional Google Workspace restriction:

```dotenv
VITE_ALLOWED_EMAIL_DOMAIN=yourcompany.com
```

Enter only the domain, not `@yourcompany.com`. Leave blank to permit any Google account accepted by Firebase Authentication.

This front-end restriction is a convenience control. Firestore UID ownership remains the main data separation control.

### 8.2 Create `.firebaserc`

Windows PowerShell:

```powershell
Copy-Item .firebaserc.example .firebaserc
```

macOS/Linux:

```bash
cp .firebaserc.example .firebaserc
```

Open `.firebaserc` and replace the placeholder:

```json
{
  "projects": {
    "default": "YOUR_PROJECT_ID"
  }
}
```

Use the exact Firebase Project ID and keep the quotation marks.

### 8.3 Verify that secret files are ignored

Run:

```bash
git status --short
```

`.env.local` should not be offered for commit because `.gitignore` excludes it.

Firebase web configuration is not a server password, but keeping environment-specific values out of Git makes deployments easier to manage and avoids accidental project confusion.

## Phase 9 — Install dependencies

Run from the repository root:

```bash
npm ci
npm --prefix functions ci
```

Why `npm ci` rather than `npm install`:

- it uses the included lockfiles;
- it installs the versions tested with this release;
- it fails clearly if the lockfile and package file disagree.

Expected result:

- a root `node_modules` folder is created;
- a `functions/node_modules` folder is created;
- both commands finish without an `npm ERR!` block.

Warnings about funding or optional packages are not normally deployment failures. Errors are.

## Phase 10 — Run local validation

### 10.1 Unit tests and production build

```bash
npm run check
```

Expected result:

- Vitest reports passed tests;
- Vite creates a `dist` folder;
- the command exits without an error.

### 10.2 Firestore Rules test

First verify Java 21:

```bash
java -version
```

Then run:

```bash
npm run test:rules
```

The first execution may download the Firestore emulator and take longer than later runs.

Expected result:

- unauthenticated access test passes by being denied;
- own-account access succeeds;
- cross-account access is denied;
- invalid rating values are rejected.

If Java is missing, use the troubleshooting guide rather than skipping Rules tests permanently.

### 10.3 Optional local application test against production Firebase

```bash
npm run dev
```

The terminal shows a local URL, commonly:

```text
http://localhost:5173
```

Open it, sign in and create a test profile. Because `VITE_USE_FIREBASE_EMULATORS=false`, this writes to the real Firebase project.

Stop the development server with `Ctrl+C`.

## Phase 11 — Authenticate the Firebase CLI

Use the repository's pinned Firebase CLI version:

```bash
npx firebase-tools login
```

A browser opens. Sign in with an account that has permission to deploy the Firebase project.

Confirm access:

```bash
npx firebase-tools projects:list
```

Your Project ID must appear.

Select the project:

```bash
npx firebase-tools use YOUR_PROJECT_ID
```

Verify:

```bash
npx firebase-tools use
```

The active project should be your Project ID.

## Phase 12 — Deploy the application

Deploy in this order so database protection exists before users reach the site.

### 12.1 Deploy Firestore Rules and indexes

```bash
npm run deploy:rules
```

Expected output includes successful deployment of:

```text
firestore: rules
firestore: indexes
```

### 12.2 Deploy Cloud Functions

```bash
npm run deploy:functions
```

On the first deployment Firebase may:

- enable required Google Cloud APIs;
- build a container image;
- ask about container image cleanup/retention.

Allow required APIs to be enabled. A reasonable cleanup policy avoids retaining old build images indefinitely.

Expected deployed functions:

```text
healthCheck
 deleteProfileData
 deleteMyAccount
```

All should be in region `asia-east2`.

If deployment says billing is required, verify the project is on Blaze and that the billing account is active.

### 12.3 Deploy Hosting

```bash
npm run deploy:hosting
```

This command builds the app and uploads `dist`.

Expected final output contains Hosting URLs similar to:

```text
https://YOUR_PROJECT_ID.web.app
https://YOUR_PROJECT_ID.firebaseapp.com
```

### 12.4 Use the safer first URL

Open:

```text
https://YOUR_PROJECT_ID.firebaseapp.com
```

The default environment setting uses the same domain as `authDomain`, which avoids unnecessary redirect-login complications.

## Phase 13 — First production test

Complete these steps before inviting users:

1. Open the production `firebaseapp.com` URL in a private/incognito window.
2. Select Google sign-in.
3. Create a self profile.
4. Give one skill a rating and target.
5. Refresh the page.
6. Confirm the profile and rating return.
7. Open the scorekeeper and record several rallies.
8. Refresh during an unfinished match.
9. Confirm the match state is recovered.
10. Save the match.
11. Create and save a tactics diagram.
12. Sign out.
13. Sign back in with the same account and confirm the records return.
14. Sign out and use a second Google account.
15. Confirm the first account's data is not visible.
16. Create one record under the second account.
17. Return to the first account and confirm its original records remain.

Also complete [`FIRST_RELEASE_CHECKLIST.md`](FIRST_RELEASE_CHECKLIST.md).

## Phase 14 — Put the repository on GitHub

Do this after the manual deployment works.

1. Create an empty GitHub repository.
2. Do not add a README, license or `.gitignore` from GitHub because the package already contains them.
3. Run from the local repository:

```bash
git init
git add .
git commit -m "Initial Firebase badminton tracker"
git branch -M main
git remote add origin https://github.com/YOUR_ACCOUNT/YOUR_REPOSITORY.git
git push -u origin main
```

Before pushing, check:

```bash
git status
git ls-files .env.local
```

The second command should return no output. Never push service-account JSON files.

For automatic deployment, follow [`GITHUB_ACTIONS_GUIDE.md`](GITHUB_ACTIONS_GUIDE.md).

## Phase 15 — Configure a custom domain

Only start after login works on the default URL.

### 15.1 Add the domain in Firebase Hosting

1. Open **Firebase Console → Hosting**.
2. Select **Add custom domain**.
3. Enter the complete hostname, for example `badminton.example.com`.
4. Follow Firebase's DNS wizard exactly.
5. Add the displayed TXT record for ownership verification when requested.
6. Add the displayed A/AAAA records after Firebase is ready for traffic.
7. Remove conflicting A, AAAA or CNAME records that point the same hostname elsewhere.
8. Wait for DNS and SSL provisioning. It can take up to 24 hours.

### 15.2 Authorize the custom hostname in Firebase Authentication

1. Open **Authentication → Settings → Authorized domains**.
2. Add `badminton.example.com` without protocol or path.

### 15.3 Make redirect fallback same-origin

The application normally opens Google login in a popup, but blocked popups can trigger redirect login. For reliable redirect login on a custom domain:

1. Change `.env.local`:

```dotenv
VITE_FIREBASE_AUTH_DOMAIN=badminton.example.com
```

2. In Google Cloud Console for the same project, open:

```text
APIs & Services → Credentials
```

3. Open the OAuth 2.0 Web client used by Firebase Authentication.
4. Add this exact authorized redirect URI:

```text
https://badminton.example.com/__/auth/handler
```

5. Save.
6. Rebuild and redeploy Hosting:

```bash
npm run deploy:hosting
```

7. Test sign-in in Chrome, Safari and an Android browser before publishing the custom address.

Do not change the other Firebase configuration values when changing `authDomain`.

## Routine updates after the first release

```bash
git pull
npm ci
npm --prefix functions ci
npm run check
npm run test:rules
npm run deploy
```

Use a preview deployment for higher-risk changes:

```bash
npm run build
npx firebase-tools hosting:channel:deploy preview-name --expires 7d
```

The CLI returns a temporary URL. Test it before deploying live.
