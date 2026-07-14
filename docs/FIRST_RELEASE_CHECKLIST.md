# First release checklist

Do not mark the release complete until every applicable item passes.

## Firebase Console

- [ ] Correct Firebase Project ID recorded.
- [ ] Project uses the Blaze plan for the full Functions deployment.
- [ ] Google Authentication provider is enabled.
- [ ] Project support email is selected.
- [ ] `localhost` is an authorized Authentication domain.
- [ ] `PROJECT_ID.firebaseapp.com` is authorized.
- [ ] `PROJECT_ID.web.app` is authorized.
- [ ] Firestore default database exists in the intended region.
- [ ] Firestore location is documented because it cannot be changed in place.
- [ ] Budget alerts are configured.

## Local files

- [ ] `.env.local` exists.
- [ ] All required Firebase values are copied exactly.
- [ ] `VITE_FUNCTIONS_REGION=asia-east2`.
- [ ] `VITE_USE_FIREBASE_EMULATORS=false` for production.
- [ ] `.firebaserc` points to the intended project.
- [ ] `git ls-files .env.local` returns no output.
- [ ] No service-account JSON is inside the repository.

## Validation

- [ ] `node --version` starts with `v22`.
- [ ] `npm ci` succeeds.
- [ ] `npm --prefix functions ci` succeeds.
- [ ] `npm run check` passes.
- [ ] Java 21 is installed.
- [ ] `npm run test:rules` passes.
- [ ] `node scripts/check-release.mjs` passes.

## Deployment

- [ ] Firestore Rules and indexes deploy successfully.
- [ ] `healthCheck` deploys in `asia-east2`.
- [ ] `deleteProfileData` deploys in `asia-east2`.
- [ ] `deleteMyAccount` deploys in `asia-east2`.
- [ ] Hosting deploys successfully.
- [ ] The application opens at `https://PROJECT_ID.firebaseapp.com`.
- [ ] No blank screen appears after hard refresh.
- [ ] Browser developer console contains no repeated startup errors.

## User flows

- [ ] Google sign-in works.
- [ ] Sign-out works.
- [ ] Self profile can be created.
- [ ] Coach/student profile can be created.
- [ ] Skill ratings save and return after refresh.
- [ ] Target ratings and notes save.
- [ ] Language switching works.
- [ ] Discipline filtering works.
- [ ] Best-of-1 scoring works.
- [ ] Best-of-3 scoring works.
- [ ] Best-of-5 format can be selected.
- [ ] Custom points and score cap work.
- [ ] Singles service tracking works.
- [ ] Doubles server/receiver and court rotation work.
- [ ] Rally score pattern is preserved.
- [ ] Undo restores score and service state.
- [ ] Match can be saved and reloaded.
- [ ] Tactics objects can be moved on a phone.
- [ ] Doubles rotation examples load.
- [ ] Singles shot-selection examples load.
- [ ] Tactics board can be saved and reloaded.
- [ ] JSON export works.
- [ ] JSON import works with a test backup.

## Security and account separation

- [ ] Account A cannot see Account B data.
- [ ] Account B cannot see Account A data.
- [ ] An unauthenticated browser cannot read Firestore data.
- [ ] Invalid rating above 10 is rejected by Rules tests.
- [ ] Profile deletion removes related records.
- [ ] Complete account deletion is tested only with a disposable test account.

## Mobile and recovery

- [ ] Android Chrome sign-in works.
- [ ] Popup-blocked or redirect login flow works.
- [ ] App reloads during a network interruption without a blank page.
- [ ] In-progress match is recovered.
- [ ] In-progress tactics state is recovered.
- [ ] App updates after a new Hosting deployment.

## Custom domain, when applicable

- [ ] DNS ownership verified.
- [ ] SSL certificate active.
- [ ] Custom hostname added to Authentication authorized domains.
- [ ] `.env.local` uses the custom hostname as `VITE_FIREBASE_AUTH_DOMAIN`.
- [ ] `https://CUSTOM_DOMAIN/__/auth/handler` is an authorized OAuth redirect URI.
- [ ] Hosting was rebuilt after the `authDomain` change.
- [ ] Custom-domain login tested on Android and desktop.
