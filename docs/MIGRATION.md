# Migration guide

Keep the old application available until migration is verified from the Firebase version and from a second login session.

## Before migration

- [ ] Confirm the Firebase application is deployed and Google sign-in works.
- [ ] Confirm the intended Google account owns the destination data.
- [ ] Export at least two copies of the old JSON backup.
- [ ] Keep one copy outside the phone or browser being migrated.

## From Version 3 local storage

### Export from the old application

1. Open the old application on the same device and browser that contains the data.
2. Do not clear browser data.
3. Open **Profiles**.
4. Select **Export backup**.
5. Confirm a `.json` file downloads.
6. Copy the file to a safe second location such as Google Drive.

### Import into Firebase

1. Open the Firebase application at the production URL.
2. Sign in with the Google account that should own the imported records.
3. Create a JSON export of the empty/new Firebase account first as a rollback point.
4. Open **Profiles → Import backup**.
5. Select the old JSON file.
6. Read the replacement warning carefully.
7. Confirm the import.
8. Wait for the completion message before closing the browser.

### Verify

Check:

- profile count;
- profile names and disciplines;
- at least five known skill ratings;
- target ratings and notes;
- match count and one detailed rally log;
- tactics diagram count and one loaded diagram;
- current language and preferences.

Then:

1. Sign out.
2. Sign in again with the same account.
3. Confirm the data returns.
4. Open the Firebase application from another browser or device.
5. Sign in with the same account.
6. Confirm cloud-synchronized data appears.

Only retire the old application after these checks pass.

## From Version 1/2 Google Sheets storage

The Firebase application intentionally does not request Google Drive or Sheets permissions.

Preferred path:

1. Use the latest local-storage edition to import/convert the old records if available.
2. Export the resulting Version 3 JSON backup.
3. Import that JSON into Firebase.

Manual fallback schema:

```json
{
  "format": "badminton-progress-tracker-backup",
  "schemaVersion": 4,
  "database": {
    "profiles": [],
    "ratings": [],
    "matches": [],
    "tactics": []
  },
  "session": null
}
```

Use a JSON file exported by the Firebase application as the authoritative shape example. Do not guess IDs or field names when a valid export is available.

## Import behaviour

The import replaces the tracker dataset belonging to the currently signed-in Firebase UID. It does not merge two accounts automatically.

Before importing into an account that already contains data:

1. Export the existing Firebase data.
2. Label both backup files clearly.
3. Import only after deciding which dataset should be authoritative.

## Wrong-account recovery

If data is imported into the wrong Google account:

1. Export the data from the wrong account.
2. Sign out.
3. Sign in with the correct account.
4. Export the correct account's existing data as a safety copy.
5. Import the desired backup.
6. Verify.
7. Delete the mistaken data from the wrong account only after verification.

## Rollback

Do not delete the old deployment immediately. Keep it read-only until users confirm that Firebase data persists after:

- refresh;
- sign-out/sign-in;
- access from a second device;
- one new rating save;
- one new match save;
- one tactics save.
