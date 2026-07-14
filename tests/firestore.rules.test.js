import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment
} from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import fs from 'node:fs';

const projectId = 'demo-badminton-tracker';
let testEnvironment;

beforeAll(async () => {
  testEnvironment = await initializeTestEnvironment({
    projectId,
    firestore: { rules: fs.readFileSync('firestore.rules', 'utf8') }
  });
});

beforeEach(async () => {
  await testEnvironment.clearFirestore();
});

afterAll(async () => {
  await testEnvironment.cleanup();
});

describe('Firestore ownership rules', () => {
  it('denies unauthenticated reads', async () => {
    const db = testEnvironment.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(db, 'users', 'alice')));
  });

  it('allows a user to create and read their own user document', async () => {
    const db = testEnvironment.authenticatedContext('alice', { email: 'alice@example.com' }).firestore();
    const reference = doc(db, 'users', 'alice');
    await assertSucceeds(setDoc(reference, {
      uid: 'alice', email: 'alice@example.com', displayName: 'Alice', photoURL: '',
      schemaVersion: 4, createdAt: new Date(), updatedAt: new Date(), lastLoginAt: new Date()
    }));
    await assertSucceeds(getDoc(reference));
  });

  it('denies cross-account access', async () => {
    const alice = testEnvironment.authenticatedContext('alice').firestore();
    const bob = testEnvironment.authenticatedContext('bob').firestore();
    await testEnvironment.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), 'users', 'alice'), {
        uid: 'alice', email: '', displayName: 'Alice', photoURL: '', schemaVersion: 4,
        createdAt: new Date(), updatedAt: new Date(), lastLoginAt: new Date()
      });
    });
    await assertSucceeds(getDoc(doc(alice, 'users', 'alice')));
    await assertFails(getDoc(doc(bob, 'users', 'alice')));
  });

  it('validates rating ranges', async () => {
    const db = testEnvironment.authenticatedContext('alice').firestore();
    const base = {
      profileId: 'p1', skillId: 'serve-low', playerRating: 7,
      coachRating: 6, targetRating: 8, notes: '', updatedAt: new Date(), updatedBy: 'alice'
    };
    await assertSucceeds(setDoc(doc(db, 'users/alice/ratings/p1__serve-low'), base));
    await assertFails(setDoc(doc(db, 'users/alice/ratings/p1__invalid'), { ...base, skillId: 'invalid', playerRating: 11 }));
  });
});
