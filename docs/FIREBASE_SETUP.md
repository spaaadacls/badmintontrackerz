# Firebase configuration worksheet

Use this worksheet while following the full beginner guide.

## Project identity

```text
Firebase project display name: ______________________________
Firebase Project ID:          ______________________________
Google Cloud project number:  ______________________________
Web app nickname:             ______________________________
Firestore region:             ______________________________
Functions region:             asia-east2
Primary production URL:       https://__________________.firebaseapp.com
Custom domain, if any:        ______________________________
```

## Console setup

### Project and billing

- [ ] Firebase project created.
- [ ] Correct Project ID recorded.
- [ ] Blaze plan active for full Functions deployment.
- [ ] Budget alerts configured.

### Web app

- [ ] Web app registered.
- [ ] Firebase configuration object copied.

### Authentication

- [ ] Google provider enabled.
- [ ] Support email selected.
- [ ] `localhost` authorized.
- [ ] `PROJECT_ID.firebaseapp.com` authorized.
- [ ] `PROJECT_ID.web.app` authorized.
- [ ] Custom domain authorized, when applicable.

### Firestore

- [ ] Default database created.
- [ ] Standard/Native mode selected.
- [ ] Production mode selected.
- [ ] Intended region selected.
- [ ] Region documented as immutable deployment information.

## `.env.local` mapping

Copy values exactly from the Firebase web configuration.

```dotenv
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=PROJECT_ID.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FUNCTIONS_REGION=asia-east2
VITE_ALLOWED_EMAIL_DOMAIN=
VITE_RECAPTCHA_ENTERPRISE_SITE_KEY=
VITE_USE_FIREBASE_EMULATORS=false
```

Checks:

- [ ] No quotes.
- [ ] No commas.
- [ ] No spaces around `=`.
- [ ] `storageBucket` copied exactly.
- [ ] `.env.local` is beside `package.json`.
- [ ] `.env.local` is not committed.

## `.firebaserc`

```json
{
  "projects": {
    "default": "YOUR_PROJECT_ID"
  }
}
```

- [ ] Placeholder replaced.
- [ ] Project ID matches `.env.local`.
- [ ] `npx firebase-tools use` shows the same project.

## Installation and tests

```bash
npm ci
npm --prefix functions ci
npm run check
npm run test:rules
node scripts/check-release.mjs
```

- [ ] Root dependencies installed.
- [ ] Functions dependencies installed.
- [ ] Unit tests passed.
- [ ] Production build passed.
- [ ] Java 21 installed.
- [ ] Firestore Rules tests passed.
- [ ] Release check passed.

## Deployment

```bash
npm run deploy:rules
npm run deploy:functions
npm run deploy:hosting
```

- [ ] Rules deployed.
- [ ] Indexes deployed.
- [ ] Three callable functions deployed.
- [ ] Hosting deployed.
- [ ] `firebaseapp.com` URL tested.
- [ ] Account separation tested.
