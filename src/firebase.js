import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  connectAuthEmulator,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  setPersistence,
  signInWithPopup,
  signInWithRedirect,
  signOut
} from 'firebase/auth';
import {
  connectFirestoreEmulator,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager
} from 'firebase/firestore';
import { connectFunctionsEmulator, getFunctions } from 'firebase/functions';
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider
} from 'firebase/app-check';

const rawFirebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const requiredConfig = ['apiKey', 'authDomain', 'projectId', 'appId'];
const missingConfig = requiredConfig.filter((key) => !rawFirebaseConfig[key]);
export const firebaseConfigurationError = missingConfig.length
  ? `Missing Firebase configuration: ${missingConfig.join(', ')}. Copy .env.example to .env.local and fill in the values from Firebase Console.`
  : '';
const fallbackProject = 'configuration-required';
const firebaseConfig = Object.freeze({
  apiKey: rawFirebaseConfig.apiKey || 'configuration-required',
  authDomain: rawFirebaseConfig.authDomain || `${fallbackProject}.firebaseapp.com`,
  projectId: rawFirebaseConfig.projectId || fallbackProject,
  storageBucket: rawFirebaseConfig.storageBucket || `${fallbackProject}.firebasestorage.app`,
  messagingSenderId: rawFirebaseConfig.messagingSenderId || '0',
  appId: rawFirebaseConfig.appId || '1:0:web:configuration-required'
});

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager()
  })
});
export const functions = getFunctions(
  app,
  import.meta.env.VITE_FUNCTIONS_REGION || 'asia-east2'
);

const useEmulators = String(import.meta.env.VITE_USE_FIREBASE_EMULATORS).toLowerCase() === 'true';
if (useEmulators && typeof window !== 'undefined') {
  connectAuthEmulator(auth, 'http://127.0.0.1:9199', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8180);
  connectFunctionsEmulator(functions, '127.0.0.1', 5001);
}

const appCheckKey = import.meta.env.VITE_RECAPTCHA_ENTERPRISE_SITE_KEY;
if (appCheckKey && !useEmulators) {
  initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider(appCheckKey),
    isTokenAutoRefreshEnabled: true
  });
}

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export async function prepareAuth() {
  if (firebaseConfigurationError) throw new Error(firebaseConfigurationError);
  await setPersistence(auth, browserLocalPersistence);
}

export function observeAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle() {
  try {
    return await signInWithPopup(auth, googleProvider);
  } catch (error) {
    const redirectCodes = new Set([
      'auth/popup-blocked',
      'auth/operation-not-supported-in-this-environment'
    ]);
    if (redirectCodes.has(error?.code)) {
      await signInWithRedirect(auth, googleProvider);
      return null;
    }
    throw error;
  }
}

export async function signOutCurrentUser() {
  await signOut(auth);
}

export function assertAllowedGoogleAccount(user) {
  if (!user) throw new Error('Google sign-in is required.');
  const allowedDomain = String(import.meta.env.VITE_ALLOWED_EMAIL_DOMAIN || '').trim().toLowerCase();
  if (!allowedDomain) return;
  const email = String(user.email || '').toLowerCase();
  if (!email.endsWith(`@${allowedDomain}`)) {
    const error = new Error(`Please sign in with a ${allowedDomain} Google Workspace account.`);
    error.code = 'auth/domain-not-allowed';
    throw error;
  }
}
