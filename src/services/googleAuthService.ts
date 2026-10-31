import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App safely without crashing if config is changed or missing
let app: any = null;
let authInstance: any = null;

try {
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
  authInstance = getAuth(app);
} catch (e) {
  console.warn('Firebase Auth optional initialization notice:', e);
}

export const auth = authInstance;

// Provider with required userinfo scopes
export const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('https://www.googleapis.com/auth/userinfo.email');
googleProvider.addScope('https://www.googleapis.com/auth/userinfo.profile');
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

// In-memory token cache (DO NOT store in localStorage per security guidelines)
let cachedAccessToken: string | null = null;
let isSigningIn = false;

export const getCachedAccessToken = (): string | null => cachedAccessToken;

/**
 * Perform real Google Sign-In via Firebase Auth Popup
 */
export async function signInWithGoogleReal(): Promise<{
  firebaseUser: FirebaseUser;
  accessToken: string | null;
}> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, googleProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    cachedAccessToken = credential?.accessToken || null;
    return {
      firebaseUser: result.user,
      accessToken: cachedAccessToken,
    };
  } finally {
    isSigningIn = false;
  }
}

/**
 * Perform real Google Sign-Out
 */
export async function signOutReal(): Promise<void> {
  cachedAccessToken = null;
  await firebaseSignOut(auth);
}

/**
 * Listen for auth state changes and manage cached token
 */
export function initGoogleAuth(
  onUserChanged?: (user: FirebaseUser | null, token: string | null) => void
) {
  return onAuthStateChanged(auth, async (user: FirebaseUser | null) => {
    if (!user) {
      cachedAccessToken = null;
    }
    if (onUserChanged) {
      onUserChanged(user, cachedAccessToken);
    }
  });
}
