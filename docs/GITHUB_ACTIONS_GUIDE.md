# GitHub Actions deployment guide

Configure automatic deployment only after a manual Firebase CLI deployment works. This separates Firebase configuration problems from CI permission problems.

The repository contains:

- `.github/workflows/ci.yml` — tests and builds every branch/pull request;
- `.github/workflows/rules.yml` — Firestore Rules emulator tests;
- `.github/workflows/deploy.yml` — production deployment from `main` or manual dispatch.

## Step 1 — Push the repository

Create an empty GitHub repository, then run:

```bash
git init
git add .
git commit -m "Initial Firebase badminton tracker"
git branch -M main
git remote add origin https://github.com/YOUR_ACCOUNT/YOUR_REPOSITORY.git
git push -u origin main
```

Confirm `.env.local` is not committed:

```bash
git ls-files .env.local
```

Expected: no output.

## Step 2 — Create a GitHub production environment

1. Open the GitHub repository.
2. Select **Settings → Environments**.
3. Select **New environment**.
4. Name it exactly:

```text
production
```

5. Optional: require approval before production deployment.
6. Optional: restrict deployment branches to `main`.

The included deploy workflow references `environment: production`.

## Step 3 — Create a deployment service account

Use a dedicated Google Cloud service account, not your personal user credential.

1. Open Google Cloud Console for the Firebase project.
2. Go to **IAM & Admin → Service Accounts**.
3. Select **Create service account**.
4. Name it, for example:

```text
github-firebase-deployer
```

5. Finish creating the account.
6. Grant only the deployment roles required by your organization. Firebase full-stack deployment can involve Firebase, Cloud Functions/Run, Artifact Registry, Cloud Build and service-account impersonation permissions.
7. If your organization does not already have a least-privilege deployment role set, start by testing in a non-production Firebase project rather than repeatedly broadening production permissions.

The simplest official Hosting-only integration is:

```bash
firebase init hosting:github
```

That wizard creates a service account and GitHub secret for Hosting previews. The included full-stack workflow deploys Hosting, Firestore and Functions, so its deployment identity can require additional Google Cloud permissions beyond Hosting-only deployment.

## Step 4 — Create a JSON key only when required

The included workflow currently uses `google-github-actions/auth` with a JSON credential secret.

1. Open the service account.
2. Open **Keys**.
3. Select **Add key → Create new key → JSON**.
4. Download the file.
5. Treat the file as a password.
6. Do not copy it into the repository folder.
7. Delete the local file after the GitHub secret is created and securely recorded according to your organization's policy.

For a higher-security setup, replace JSON keys with Google Cloud Workload Identity Federation. That avoids a long-lived private key but requires a separate trust configuration.

## Step 5 — Add GitHub secrets

Open:

```text
GitHub repository → Settings → Secrets and variables → Actions
```

Select **New repository secret** for each item.

### Required deployment secrets

| Secret | Value |
|---|---|
| `FIREBASE_PROJECT_ID` | Exact Firebase Project ID |
| `FIREBASE_SERVICE_ACCOUNT` | Entire JSON key file content |
| `VITE_FIREBASE_API_KEY` | Web app `apiKey` |
| `VITE_FIREBASE_AUTH_DOMAIN` | Usually `PROJECT_ID.firebaseapp.com` |
| `VITE_FIREBASE_STORAGE_BUCKET` | Exact Web app `storageBucket` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Web app `messagingSenderId` |
| `VITE_FIREBASE_APP_ID` | Web app `appId` |

### Optional secrets

| Secret | Value |
|---|---|
| `VITE_ALLOWED_EMAIL_DOMAIN` | Workspace domain without `@` |
| `VITE_RECAPTCHA_ENTERPRISE_SITE_KEY` | App Check public site key |

The workflow uses `FIREBASE_PROJECT_ID` for both the Vite build and Firebase CLI target.

### Correct way to paste service-account JSON

1. Open the downloaded JSON key in a text editor.
2. Select all content from the first `{` to the last `}`.
3. Paste it as one GitHub secret value.
4. Do not add Markdown code fences.
5. Save.

## Step 6 — Run CI before production deployment

1. Open **Actions** in GitHub.
2. Open **Continuous integration**.
3. Confirm the latest run passes.
4. Open **Firestore security rules**.
5. Use **Run workflow** if it has not run automatically.
6. Confirm it passes.

The Rules workflow installs Java 21 because the Firestore emulator requires Java.

## Step 7 — Run production deployment manually first

1. Open **Actions → Deploy Firebase production**.
2. Select **Run workflow**.
3. Choose branch `main`.
4. Select **Run workflow**.
5. Open the running job.
6. Watch these stages:
   - Authenticate to Google Cloud;
   - Install dependencies;
   - Test and build;
   - Deploy Hosting, Firestore and Functions.

Do not enable unattended production pushes until this manual workflow succeeds at least once.

## Step 8 — Test the deployed application

Open:

```text
https://YOUR_PROJECT_ID.firebaseapp.com
```

Repeat the critical tests in [`FIRST_RELEASE_CHECKLIST.md`](FIRST_RELEASE_CHECKLIST.md).

## Step 9 — Understand automatic triggers

The included production workflow runs when:

- code is pushed to `main`; and
- the changed path matches application, Firebase or dependency files.

It can also be started manually through `workflow_dispatch`.

The concurrency rule prevents two production deployments from running at the same time.

## Common GitHub deployment failures

### `google-github-actions/auth failed`

Check:

- `FIREBASE_SERVICE_ACCOUNT` contains valid complete JSON;
- the JSON key has not been disabled or deleted;
- the service account belongs to the intended Google Cloud project.

### Permission denied while deploying Functions

The service account can authenticate but lacks one or more deployment permissions. Compare with a successful local deployment account and review the exact denied permission in the GitHub log. Do not solve this by granting project Owner unless your organization's security policy explicitly permits it.

### Build says Firebase configuration is missing

One or more `VITE_...` GitHub secrets is missing or empty. Check spelling and capitalization.

### Deployment uses the wrong project

Verify:

- `FIREBASE_PROJECT_ID` GitHub secret;
- `.firebaserc` in the repository;
- the project shown in the workflow deployment log.

### Rules workflow cannot download/start emulator

Rerun the job once. If it repeats, inspect Java setup and Firebase CLI logs. The workflow explicitly installs Java 21.

## Safer alternative: Hosting preview integration

Firebase's official Hosting GitHub wizard can create pull-request preview URLs:

```bash
firebase init hosting:github
```

Use this if you want automated Hosting previews while keeping Firestore Rules and Functions deployment manual. Review generated workflow files before replacing the repository's existing workflows.
