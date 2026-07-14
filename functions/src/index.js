import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { setGlobalOptions } from 'firebase-functions/v2/options';

initializeApp();
setGlobalOptions({
  region: 'asia-east2',
  maxInstances: 10,
  timeoutSeconds: 60,
  memory: '256MiB'
});

const db = getFirestore();
const COLLECTIONS = ['profiles', 'ratings', 'matches', 'tactics', 'private'];

function requireUid(request) {
  const uid = request.auth?.uid;
  if (!uid) {
    throw new HttpsError('unauthenticated', 'Google sign-in is required.');
  }
  return uid;
}

async function deleteQueryInBatches(query, batchSize = 300) {
  let deleted = 0;
  while (true) {
    const snapshot = await query.limit(batchSize).get();
    if (snapshot.empty) return deleted;
    const batch = db.batch();
    snapshot.docs.forEach((document) => batch.delete(document.ref));
    await batch.commit();
    deleted += snapshot.size;
    if (snapshot.size < batchSize) return deleted;
  }
}

export const healthCheck = onCall(async (request) => {
  const uid = requireUid(request);
  return {
    ok: true,
    uid,
    version: '4.1.0',
    serverTime: new Date().toISOString()
  };
});

export const deleteProfileData = onCall(async (request) => {
  const uid = requireUid(request);
  const profileId = String(request.data?.profileId || '').trim();
  if (!profileId || profileId.length > 120) {
    throw new HttpsError('invalid-argument', 'A valid profileId is required.');
  }

  const userRef = db.collection('users').doc(uid);
  const counts = {};
  for (const collectionName of ['ratings', 'matches', 'tactics']) {
    counts[collectionName] = await deleteQueryInBatches(
      userRef.collection(collectionName).where('profileId', '==', profileId)
    );
  }
  await userRef.collection('profiles').doc(profileId).delete();
  await userRef.set({ updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  return { ok: true, profileId, deleted: counts };
});

export const deleteMyAccount = onCall(async (request) => {
  const uid = requireUid(request);
  const confirmation = String(request.data?.confirmation || '');
  if (confirmation !== 'DELETE') {
    throw new HttpsError('failed-precondition', 'Type DELETE to confirm account deletion.');
  }

  const userRef = db.collection('users').doc(uid);
  const counts = {};
  for (const collectionName of COLLECTIONS) {
    counts[collectionName] = await deleteQueryInBatches(userRef.collection(collectionName));
  }
  await userRef.delete();
  await getAuth().deleteUser(uid);
  return { ok: true, deleted: counts };
});
