# Troubleshooting guide

Start with the exact visible error. Do not recreate the Firebase project as the first response; most failures are configuration or permission issues.

## Diagnostic information to collect

From the repository root, run:

```bash
node --version
npm --version
npx firebase-tools --version
npx firebase-tools use
npx firebase-tools projects:list
npm run build
```

In the browser:

1. Open the app.
2. Open Developer Tools.
3. Open **Console** and **Network**.
4. Reload.
5. Copy the first meaningful error, not only later repeated errors.

## App shows “Missing Firebase configuration”

Cause: `.env.local` is absent, misspelled or incomplete at build time.

Fix:

1. Confirm the file is named exactly `.env.local`.
2. Confirm it is in the repository root beside `package.json`.
3. Check required variables:

```text
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_APP_ID
```

4. Remove quotes and spaces around `=`.
5. Rebuild and redeploy:

```bash
npm run deploy:hosting
```

Vite reads environment variables during the build. Editing `.env.local` does not alter an already-deployed build.

## `auth/unauthorized-domain`

Cause: the current hostname is not allowed by Firebase Authentication.

Fix:

1. Copy only the hostname from the browser address bar.
2. Open **Firebase Console → Authentication → Settings → Authorized domains**.
3. Add the hostname without `https://` or a path.
4. Retry in a new private/incognito tab.

## Google popup is blocked or login returns to the sign-in screen

The app falls back to redirect login when the popup is blocked.

First test the canonical URL:

```text
https://PROJECT_ID.firebaseapp.com
```

Confirm:

```dotenv
VITE_FIREBASE_AUTH_DOMAIN=PROJECT_ID.firebaseapp.com
```

For a custom domain or a `web.app` primary URL, follow the same-origin redirect instructions in the beginner guide, including the `/__/auth/handler` OAuth redirect URI.

## `auth/popup-closed-by-user`

The user closed the Google account window before login finished. Retry and finish the Google flow. This is not a Firestore problem.

## `Missing or insufficient permissions`

Most common causes:

- Firestore Rules were not deployed;
- the app points to a different Firebase Project ID;
- the user is not signed in;
- the document does not match the Rules data shape.

Fix sequence:

```bash
npx firebase-tools use
npm run deploy:rules
```

Then confirm `.env.local` and `.firebaserc` use the same Project ID.

Run:

```bash
npm run test:rules
```

## Firestore says database does not exist

Create the default Firestore database in Firebase Console. Deploying Rules does not always create the database for you.

Path:

```text
Firebase Console → Firestore Database → Create database
```

## Data from another Google account is missing

This is expected. Data is under:

```text
users/{firebaseUid}
```

Different Google accounts receive different Firebase UIDs and separate data stores.

## Functions deployment says billing is required

The complete Functions deployment requires the Blaze plan.

Fix:

1. Upgrade the same Firebase project to Blaze.
2. Confirm the billing account is active.
3. Retry:

```bash
npm run deploy:functions
```

## Callable function not found

Symptoms may include `functions/not-found` or 404 for a callable function.

Check:

1. Functions were deployed.
2. The client and server both use `asia-east2`.
3. The app is using the correct Firebase Project ID.

Commands:

```bash
npx firebase-tools functions:list
```

Expected names:

```text
healthCheck
deleteProfileData
deleteMyAccount
```

## Function exists but client uses the wrong region

Check `.env.local`:

```dotenv
VITE_FUNCTIONS_REGION=asia-east2
```

Check `functions/src/index.js`:

```javascript
region: 'asia-east2'
```

After correcting `.env.local`, rebuild Hosting:

```bash
npm run deploy:hosting
```

## `firebase: command not found`

Use the repository dependency instead of relying on a global install:

```bash
npx firebase-tools --version
```

All npm deployment scripts also use the locally installed package through npm's command path.

## Node engine error

The repository requires Node 22.

Check:

```bash
node --version
```

Install/switch to Node 22, delete no lockfiles, then reinstall:

Windows PowerShell:

```powershell
Remove-Item -Recurse -Force node_modules
Remove-Item -Recurse -Force functions\node_modules
npm ci
npm --prefix functions ci
```

macOS/Linux:

```bash
rm -rf node_modules functions/node_modules
npm ci
npm --prefix functions ci
```

## Firestore Rules test fails because Java is missing

Check:

```bash
java -version
```

Install Java 21, restart the terminal and retry:

```bash
npm run test:rules
```

## Emulator port already in use

Configured ports:

```text
Authentication 9199
Firestore      8180
Functions      5001
Hosting        5000
Emulator UI    4000
```

Stop the previous emulator process or change the ports consistently in both `firebase.json` and `src/firebase.js`.

## Local emulator starts but app uses production Firebase

Set in `.env.local`:

```dotenv
VITE_USE_FIREBASE_EMULATORS=true
```

Restart the Vite development server after changing environment variables.

Before production build, restore:

```dotenv
VITE_USE_FIREBASE_EMULATORS=false
```

## Blank page after Hosting deployment

Run locally:

```bash
npm run build
npm run preview
```

If local preview works:

1. redeploy Hosting;
2. open a private/incognito window;
3. inspect the browser Console and Network tabs;
4. confirm `index.html` and hashed JS files return HTTP 200;
5. confirm the Content Security Policy is not blocking a newly added external resource.

## Page works until a hard refresh on a sub-route

The included `firebase.json` rewrites all routes to `/index.html`. Redeploy Hosting configuration:

```bash
npm run deploy:hosting
```

## Old version remains after deployment

1. Confirm deployment completed.
2. Open the production URL in a private/incognito window.
3. Hard refresh.
4. In browser application settings, unregister the service worker only when normal refresh does not update.
5. Do not delete user Firestore data while troubleshooting static caching.

## Custom-domain SSL remains pending

Check Firebase Hosting's exact DNS instructions. Remove conflicting A, AAAA or CNAME records for the same hostname. DNS and SSL provisioning can take up to 24 hours.

## GitHub Actions deployment fails but local deployment succeeds

This normally indicates GitHub secret or service-account permission problems, not application code.

Check:

- all required `VITE_...` secrets;
- `FIREBASE_PROJECT_ID`;
- complete valid `FIREBASE_SERVICE_ACCOUNT` JSON;
- service-account deployment roles;
- production environment approvals.

## Storage quota or Firestore usage concern

Open Firebase Console usage dashboards and Google Cloud Billing reports. Configure budget alerts. JSON export remains useful as a portable user backup but is not a substitute for project-level monitoring.

## Last-resort clean reinstall

Do not delete source or lockfiles.

Windows PowerShell:

```powershell
Remove-Item -Recurse -Force node_modules, functions\node_modules, dist
npm ci
npm --prefix functions ci
npm run check
```

macOS/Linux:

```bash
rm -rf node_modules functions/node_modules dist
npm ci
npm --prefix functions ci
npm run check
```
