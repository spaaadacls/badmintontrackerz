import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

describe('Firebase repository package', () => {
  it('has no Google Apps Script runtime dependency', () => {
    const source = read('src/app.js') + read('src/repository.js');
    for (const forbidden of ['google.script.run', 'SpreadsheetApp', 'DriveApp', 'PropertiesService']) {
      expect(source).not.toContain(forbidden);
    }
  });

  it('requires Google authentication and UID-scoped Firestore rules', () => {
    const auth = read('src/firebase.js');
    const rules = read('firestore.rules');
    expect(auth).toContain('GoogleAuthProvider');
    expect(auth).toContain('signInWithPopup');
    expect(auth).toContain('signInWithRedirect');
    expect(rules).toContain('request.auth.uid == uid');
    expect(rules).toContain('allow read, write: if false');
  });

  it('preserves the scorekeeper and tactics capabilities', () => {
    const app = read('src/app.js');
    for (const feature of [
      'bestOf', 'targetPoints', 'initialServerPlayer', 'initialReceiverPlayer',
      'rallyLog', 'scorePatternStats', 'TACTIC_EXAMPLES', 'renderTacticsBoard'
    ]) {
      expect(app).toContain(feature);
    }
  });

  it('contains deployment and security configuration', () => {
    const firebase = JSON.parse(read('firebase.json'));
    expect(firebase.hosting.rewrites[0]).toEqual({ source: '**', destination: '/index.html' });
    expect(firebase.firestore.rules).toBe('firestore.rules');
    expect(firebase.functions[0].source).toBe('functions');
  });
});
