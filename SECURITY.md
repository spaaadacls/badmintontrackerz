# Security policy

## Main controls

- Google identity is established by Firebase Authentication.
- Firestore documents are namespaced by Firebase UID.
- Firestore Rules deny unauthenticated and cross-UID access.
- Firebase client configuration is public by design; authorization does not depend on hiding it.
- No Google Drive, Google Sheets or Gmail permissions are requested.
- Cloud Functions independently require `request.auth.uid`.
- Input lengths, disciplines, languages, rating ranges and match limits are validated in both repository code and Firestore Rules where practical.
- Hosting sends content-type, referrer, permissions and content-security headers.
- App Check with reCAPTCHA Enterprise can be enabled after monitoring.

## Sensitive data guidance

Do not store medical details or other unnecessary sensitive personal information in profile notes. A coach should obtain appropriate consent before storing a student's personal data.

Firestore offline persistence leaves an encrypted-at-rest browser-managed cache only to the extent provided by the browser/device. Users on shared devices should sign out and use appropriate device security.

## Reporting a vulnerability

Use a private GitHub Security Advisory for the repository. Do not open a public issue containing exploitable details or user data.
