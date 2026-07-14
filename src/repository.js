import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from './firebase.js';

const APP_VERSION = '4.1.0';
const SCHEMA_VERSION = 4;
const MAX_BATCH_WRITES = 400;
const DISCIPLINES = new Set(['MS', 'WS', 'MD', 'WD', 'XD_M', 'XD_W']);
const LANGUAGES = new Set(['en', 'yue', 'zh']);

let currentUser = null;

function requireUser() {
  if (!currentUser?.uid) throw new Error('Google sign-in is required.');
  return currentUser;
}

function userRef() {
  return doc(db, 'users', requireUser().uid);
}

function userCollection(name) {
  return collection(userRef(), name);
}

function toIso(value, fallback = '') {
  if (!value) return fallback;
  if (typeof value === 'string') return value;
  if (typeof value.toDate === 'function') return value.toDate().toISOString();
  if (value instanceof Date) return value.toISOString();
  return fallback;
}

function serialiseDocument(snapshot) {
  const value = snapshot.data();
  const result = { ...value };
  for (const [key, entry] of Object.entries(result)) {
    if (entry && typeof entry.toDate === 'function') result[key] = entry.toDate().toISOString();
  }
  return result;
}

function clampRating(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.max(0, Math.min(10, Math.round(number)));
}

function cleanString(value, maxLength) {
  return String(value ?? '').trim().slice(0, maxLength);
}

function cleanProfile(input = {}) {
  const now = new Date().toISOString();
  return {
    profileId: cleanString(input.profileId, 120),
    profileType: input.profileType === 'student' ? 'student' : 'self',
    name: cleanString(input.name, 100),
    email: cleanString(input.email, 150),
    discipline: DISCIPLINES.has(input.discipline) ? input.discipline : 'MS',
    preferredLanguage: LANGUAGES.has(input.preferredLanguage) ? input.preferredLanguage : 'en',
    notes: String(input.notes ?? '').slice(0, 2000),
    createdAt: toIso(input.createdAt, now),
    updatedAt: now,
    createdBy: requireUser().uid
  };
}

function cleanRating(profileId, input = {}) {
  return {
    profileId: cleanString(profileId, 120),
    skillId: cleanString(input.skillId, 120),
    playerRating: clampRating(input.playerRating),
    coachRating: clampRating(input.coachRating),
    targetRating: clampRating(input.targetRating),
    notes: String(input.notes ?? '').slice(0, 2000),
    updatedAt: new Date().toISOString(),
    updatedBy: requireUser().uid
  };
}

function cleanMatch(input = {}) {
  const games = Array.isArray(input.games)
    ? input.games
    : safeJsonArray(input.gamesJson);
  const rallyLog = Array.isArray(input.rallyLog)
    ? input.rallyLog
    : safeJsonArray(input.rallyLogJson);
  return {
    matchId: cleanString(input.matchId, 120),
    profileId: cleanString(input.profileId, 120),
    sideA: cleanString(input.sideA || 'Side A', 120),
    sideB: cleanString(input.sideB || 'Side B', 120),
    discipline: DISCIPLINES.has(input.discipline) ? input.discipline : 'MS',
    matchType: input.matchType === 'doubles' ? 'doubles' : 'singles',
    bestOf: [1, 3, 5].includes(Number(input.bestOf)) ? Number(input.bestOf) : 3,
    targetPoints: Math.max(1, Math.min(99, Number(input.targetPoints ?? input.pointsToWin) || 21)),
    winByTwo: input.winByTwo !== false,
    pointCap: Math.max(0, Math.min(199, Number(input.pointCap ?? input.scoreCap) || 30)),
    players: Array.isArray(input.players)
      ? input.players.slice(0, 2).map((side) => Array.isArray(side)
        ? side.slice(0, 2).map((name) => cleanString(name, 120))
        : [])
      : [],
    games: games.slice(0, 5),
    rallyLog: rallyLog.slice(0, 1000),
    winner: cleanString(input.winner, 120),
    startedAt: toIso(input.startedAt, ''),
    completedAt: toIso(input.completedAt, new Date().toISOString()),
    notes: String(input.notes ?? '').slice(0, 500),
    savedAt: new Date().toISOString(),
    savedBy: requireUser().uid
  };
}

function cleanTactic(input = {}) {
  const diagram = input.diagram && typeof input.diagram === 'object'
    ? input.diagram
    : safeJsonObject(input.diagramJson);
  const now = new Date().toISOString();
  return {
    tacticId: cleanString(input.tacticId, 120),
    profileId: cleanString(input.profileId, 120),
    title: cleanString(input.title || 'Tactics diagram', 150),
    discipline: DISCIPLINES.has(input.discipline) ? input.discipline : 'MD',
    diagram,
    createdAt: toIso(input.createdAt, now),
    updatedAt: now,
    savedBy: requireUser().uid
  };
}

function safeJsonArray(value) {
  try {
    const parsed = JSON.parse(value || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function safeJsonObject(value) {
  try {
    const parsed = JSON.parse(value || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

async function commitOperations(operations) {
  for (let index = 0; index < operations.length; index += MAX_BATCH_WRITES) {
    const batch = writeBatch(db);
    operations.slice(index, index + MAX_BATCH_WRITES).forEach((operation) => operation(batch));
    await batch.commit();
  }
}

async function ensureUserDocument(user) {
  const reference = doc(db, 'users', user.uid);
  const existing = await getDoc(reference);
  const payload = {
    uid: user.uid,
    email: cleanString(user.email, 254),
    displayName: cleanString(user.displayName, 120),
    photoURL: cleanString(user.photoURL, 500),
    schemaVersion: SCHEMA_VERSION,
    updatedAt: serverTimestamp(),
    lastLoginAt: serverTimestamp()
  };
  if (!existing.exists()) payload.createdAt = serverTimestamp();
  await setDoc(reference, payload, { merge: true });
}

export async function setRepositoryUser(user) {
  currentUser = user || null;
  if (currentUser) await ensureUserDocument(currentUser);
}

export function clearRepositoryUser() {
  currentUser = null;
}

export async function loadBootstrap(skills) {
  const user = requireUser();
  const [profilesSnapshot, ratingsSnapshot, matchesSnapshot, tacticsSnapshot, sessionSnapshot] = await Promise.all([
    getDocs(userCollection('profiles')),
    getDocs(userCollection('ratings')),
    getDocs(userCollection('matches')),
    getDocs(query(userCollection('tactics'), limit(250))),
    getDoc(doc(userRef(), 'private', 'session'))
  ]);

  const profiles = profilesSnapshot.docs.map(serialiseDocument);
  const ratings = ratingsSnapshot.docs.map(serialiseDocument);
  const matches = matchesSnapshot.docs.map((snapshot) => {
    const record = serialiseDocument(snapshot);
    return {
      ...record,
      gamesJson: JSON.stringify(Array.isArray(record.games) ? record.games : []),
      rallyLogJson: JSON.stringify(Array.isArray(record.rallyLog) ? record.rallyLog : [])
    };
  });
  const tactics = tacticsSnapshot.docs.map((snapshot) => {
    const record = serialiseDocument(snapshot);
    return {
      ...record,
      diagramJson: JSON.stringify(record.diagram && typeof record.diagram === 'object' ? record.diagram : {})
    };
  });
  matches.sort((a, b) => Date.parse(b.completedAt || b.savedAt || 0) - Date.parse(a.completedAt || a.savedAt || 0));
  tactics.sort((a, b) => Date.parse(b.updatedAt || b.createdAt || 0) - Date.parse(a.updatedAt || a.createdAt || 0));

  return {
    app: { name: 'Badminton Progress Tracker', version: APP_VERSION },
    user: {
      uid: user.uid,
      email: user.email || '',
      displayName: user.displayName || user.email || 'Google account',
      photoURL: user.photoURL || '',
      privacyNote: 'Data is stored in Cloud Firestore and isolated by your Firebase user ID.'
    },
    profiles,
    ratings,
    matches,
    tactics,
    session: sessionSnapshot.exists() ? serialiseDocument(sessionSnapshot) : null,
    databaseUrl: '',
    skills
  };
}

export async function saveProfile(input) {
  const record = cleanProfile(input);
  if (!record.profileId) throw new Error('A profile ID is required.');
  if (!record.name) throw new Error('Please enter a name.');
  await setDoc(doc(userCollection('profiles'), record.profileId), {
    ...record,
    createdAt: input.createdAt ? input.createdAt : serverTimestamp(),
    updatedAt: serverTimestamp()
  }, { merge: true });
  return record;
}

export async function saveRatings(profileId, items) {
  const records = (Array.isArray(items) ? items : [])
    .map((item) => cleanRating(profileId, item))
    .filter((item) => item.profileId && item.skillId);
  const operations = records.map((record) => (batch) => {
    const id = `${record.profileId}__${record.skillId}`;
    batch.set(doc(userCollection('ratings'), id), {
      ...record,
      updatedAt: serverTimestamp()
    }, { merge: true });
  });
  await commitOperations(operations);
  return records;
}

export async function saveMatch(input) {
  const record = cleanMatch(input);
  if (!record.matchId) throw new Error('A match ID is required.');
  await setDoc(doc(userCollection('matches'), record.matchId), {
    ...record,
    completedAt: record.completedAt,
    savedAt: serverTimestamp()
  }, { merge: true });
  return {
    ...record,
    gamesJson: JSON.stringify(record.games),
    rallyLogJson: JSON.stringify(record.rallyLog)
  };
}

export async function saveTactic(input) {
  const record = cleanTactic(input);
  if (!record.tacticId) throw new Error('A tactics diagram ID is required.');
  await setDoc(doc(userCollection('tactics'), record.tacticId), {
    ...record,
    createdAt: input.createdAt ? input.createdAt : serverTimestamp(),
    updatedAt: serverTimestamp()
  }, { merge: true });
  return {
    ...record,
    diagramJson: JSON.stringify(record.diagram)
  };
}

export async function deleteTactic(tacticId) {
  await deleteDoc(doc(userCollection('tactics'), cleanString(tacticId, 120)));
  return { ok: true };
}

async function deleteProfileFallback(profileId) {
  const collections = ['ratings', 'matches', 'tactics'];
  const operations = [];
  for (const name of collections) {
    const snapshot = await getDocs(query(userCollection(name), where('profileId', '==', profileId)));
    snapshot.docs.forEach((snapshot) => operations.push((batch) => batch.delete(snapshot.ref)));
  }
  operations.push((batch) => batch.delete(doc(userCollection('profiles'), profileId)));
  await commitOperations(operations);
}

export async function deleteProfile(profileId) {
  const cleanId = cleanString(profileId, 120);
  if (!cleanId) throw new Error('A profile ID is required.');
  try {
    const callable = httpsCallable(functions, 'deleteProfileData');
    await callable({ profileId: cleanId });
  } catch (error) {
    console.warn('Callable profile deletion failed; using Firestore fallback.', error);
    await deleteProfileFallback(cleanId);
  }
  return { ok: true };
}

export async function saveSession(session) {
  const safeSession = JSON.parse(JSON.stringify(session || {}));
  await setDoc(doc(userRef(), 'private', 'session'), {
    ...safeSession,
    updatedAt: serverTimestamp()
  }, { merge: false });
  return { ok: true };
}

async function deleteAllUserDocuments() {
  const operations = [];
  for (const name of ['profiles', 'ratings', 'matches', 'tactics', 'private']) {
    const snapshot = await getDocs(userCollection(name));
    snapshot.docs.forEach((snapshot) => operations.push((batch) => batch.delete(snapshot.ref)));
  }
  await commitOperations(operations);
}

export async function replaceDatabase(database, session = null) {
  const source = database && typeof database === 'object' ? database : {};
  const migrationRef = doc(userRef(), 'private', 'migration');
  await deleteAllUserDocuments();
  await setDoc(migrationRef, {
    status: 'running',
    startedAt: serverTimestamp(),
    schemaVersion: SCHEMA_VERSION
  }, { merge: false });
  const operations = [];
  (source.profiles || []).forEach((item) => {
    const record = cleanProfile(item);
    if (!record.profileId || !record.name) return;
    operations.push((batch) => batch.set(doc(userCollection('profiles'), record.profileId), record));
  });
  (source.ratings || []).forEach((item) => {
    const record = cleanRating(item.profileId, item);
    if (!record.profileId || !record.skillId) return;
    operations.push((batch) => batch.set(doc(userCollection('ratings'), `${record.profileId}__${record.skillId}`), record));
  });
  (source.matches || []).forEach((item) => {
    const record = cleanMatch(item);
    if (!record.matchId) return;
    operations.push((batch) => batch.set(doc(userCollection('matches'), record.matchId), record));
  });
  (source.tactics || []).forEach((item) => {
    const record = cleanTactic(item);
    if (!record.tacticId) return;
    operations.push((batch) => batch.set(doc(userCollection('tactics'), record.tacticId), record));
  });
  if (session) {
    operations.push((batch) => batch.set(doc(userRef(), 'private', 'session'), {
      ...JSON.parse(JSON.stringify(session)),
      updatedAt: new Date().toISOString()
    }));
  }
  await commitOperations(operations);
  await setDoc(migrationRef, {
    status: 'complete',
    completedAt: serverTimestamp(),
    schemaVersion: SCHEMA_VERSION
  }, { merge: false });
  return { ok: true };
}

export async function resetCloudData() {
  await replaceDatabase({ profiles: [], ratings: [], matches: [], tactics: [] }, null);
  return { ok: true };
}

export async function healthCheck() {
  try {
    const callable = httpsCallable(functions, 'healthCheck');
    const result = await callable({});
    return result.data;
  } catch (error) {
    const user = requireUser();
    await getDoc(doc(db, 'users', user.uid));
    return { ok: true, uid: user.uid, fallback: true };
  }
}

export async function repositoryAction(functionName, ...args) {
  switch (functionName) {
    case 'getBootstrapData': return loadBootstrap(args[0]);
    case 'saveProfile': return saveProfile(args[0]);
    case 'deleteProfile': return deleteProfile(args[0]);
    case 'saveRatings': return saveRatings(args[0], args[1]);
    case 'saveMatch': return saveMatch(args[0]);
    case 'saveTactic': return saveTactic(args[0]);
    case 'deleteTactic': return deleteTactic(args[0]);
    case 'saveSession': return saveSession(args[0]);
    case 'replaceDatabase': return replaceDatabase(args[0], args[1]);
    case 'resetCloudData': return resetCloudData();
    case 'healthCheck': return healthCheck();
    default: throw new Error(`Unknown repository action: ${functionName}`);
  }
}
