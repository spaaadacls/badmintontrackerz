# Deploy from an Android phone using Google Cloud Shell

A desktop computer is easier, but the repository can be deployed from an Android phone. Use Chrome in **Desktop site** mode and Google Cloud Shell.

Cloud Shell is browser-based, pre-authenticated and normally includes the Firebase CLI. A hardware keyboard is strongly recommended.

## Part 1 — Create Firebase services in the browser

Complete these Firebase Console tasks first:

1. Create the Firebase project.
2. Upgrade to Blaze for the complete Functions deployment.
3. Register a Web app.
4. Enable the Google Authentication provider.
5. Confirm authorized domains.
6. Create Firestore in the intended region.

Follow Phases 3–7 in [`BEGINNER_DEPLOYMENT_GUIDE.md`](BEGINNER_DEPLOYMENT_GUIDE.md).

## Part 2 — Put the repository in GitHub

The easiest phone workflow is:

1. Create a new empty repository at GitHub.
2. From a computer, upload/push the package once; or use GitHub's browser upload if your mobile browser supports uploading the extracted folder correctly.
3. Confirm GitHub shows `package.json`, `src`, `functions`, `firebase.json` and `firestore.rules`.

Avoid uploading the ZIP as the only repository file. Cloud Shell needs the extracted source files.

## Part 3 — Open Cloud Shell

1. In Android Chrome, open https://shell.cloud.google.com/.
2. Open Chrome's menu.
3. Enable **Desktop site**.
4. Approve Cloud Shell initialization.
5. Wait for the terminal prompt.

Set the Google Cloud project:

```bash
gcloud config set project YOUR_FIREBASE_PROJECT_ID
```

Verify:

```bash
gcloud config get-value project
firebase projects:list
```

## Part 4 — Clone the GitHub repository

For a public repository:

```bash
git clone https://github.com/YOUR_ACCOUNT/YOUR_REPOSITORY.git
cd YOUR_REPOSITORY
```

For a private repository, use GitHub authentication. A GitHub personal access token may be required if the browser cannot complete the credential flow. Do not paste a token into files or commit history.

Verify the folder:

```bash
ls
```

You should see `package.json` and `firebase.json`.

## Part 5 — Create `.env.local` in Cloud Shell

Use Cloud Shell Editor:

1. Select **Open Editor** in the Cloud Shell toolbar.
2. Open the repository folder.
3. Duplicate `.env.example` as `.env.local`.
4. Paste the Firebase Web app values.
5. Save.

Alternatively, use the terminal:

```bash
cp .env.example .env.local
nano .env.local
```

In `nano`:

- paste or type the values;
- press `Ctrl+O`, then Enter to save;
- press `Ctrl+X` to exit.

Required format:

```dotenv
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=YOUR_PROJECT_ID.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_FUNCTIONS_REGION=asia-east2
VITE_ALLOWED_EMAIL_DOMAIN=
VITE_RECAPTCHA_ENTERPRISE_SITE_KEY=
VITE_USE_FIREBASE_EMULATORS=false
```

Create `.firebaserc`:

```bash
cp .firebaserc.example .firebaserc
nano .firebaserc
```

Replace the placeholder with the exact project ID.

## Part 6 — Check Node and install dependencies

```bash
node --version
npm --version
firebase --version
```

The repository requires Node 22. If Cloud Shell is using another supported Node version manager configuration, switch to Node 22 before installing.

Install:

```bash
npm ci
npm --prefix functions ci
```

Run validation:

```bash
npm run check
```

Rules tests also need Java 21. Check:

```bash
java -version
```

Then:

```bash
npm run test:rules
```

## Part 7 — Select the Firebase project

```bash
firebase use YOUR_FIREBASE_PROJECT_ID
firebase use
```

Cloud Shell is normally already authenticated with your Google account. If Firebase reports that login is required, run:

```bash
firebase login --no-localhost
```

Follow the displayed authorization URL and paste the returned code into Cloud Shell.

## Part 8 — Deploy

```bash
npm run deploy:rules
npm run deploy:functions
npm run deploy:hosting
```

Open the final URL:

```text
https://YOUR_PROJECT_ID.firebaseapp.com
```

Complete the first production tests in [`FIRST_RELEASE_CHECKLIST.md`](FIRST_RELEASE_CHECKLIST.md).

## Part 9 — Future phone deployments

Open Cloud Shell and run:

```bash
cd YOUR_REPOSITORY
git pull
npm ci
npm --prefix functions ci
npm run check
npm run deploy
```

Cloud Shell home-directory storage is persistent but not a substitute for GitHub. Commit source changes to GitHub before relying on them.

## Android-specific troubleshooting

### Terminal text is too small

Use landscape orientation, Desktop site mode and browser zoom.

### Paste adds unwanted formatting

Paste into Cloud Shell Editor rather than the terminal, especially for `.env.local` and JSON.

### Google login loops after deployment

Use the `firebaseapp.com` Hosting URL first. Confirm it is authorized in Firebase Authentication. Custom domains need the additional `authDomain` steps in the beginner guide.

### Cloud Shell session closes

Reopen Cloud Shell, return to the repository folder and rerun the interrupted command. Deployment commands are safe to retry.
