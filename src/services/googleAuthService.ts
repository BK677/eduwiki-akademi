import {
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { auth as sharedAuth } from './firebase';

// Combined OAuth Scopes (userinfo + Google Classroom)
export const SCOPES: string[] = [
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/userinfo.profile',
  'https://www.googleapis.com/auth/classroom.addons.student',
  'https://www.googleapis.com/auth/classroom.addons.teacher',
  'https://www.googleapis.com/auth/classroom.announcements',
  'https://www.googleapis.com/auth/classroom.announcements.readonly',
  'https://www.googleapis.com/auth/classroom.courses',
  'https://www.googleapis.com/auth/classroom.courses.readonly',
  'https://www.googleapis.com/auth/classroom.coursework.me',
  'https://www.googleapis.com/auth/classroom.coursework.me.readonly',
  'https://www.googleapis.com/auth/classroom.coursework.students',
  'https://www.googleapis.com/auth/classroom.coursework.students.readonly',
  'https://www.googleapis.com/auth/classroom.courseworkmaterials',
  'https://www.googleapis.com/auth/classroom.courseworkmaterials.readonly',
  'https://www.googleapis.com/auth/classroom.guardianlinks.me.readonly',
  'https://www.googleapis.com/auth/classroom.guardianlinks.students',
  'https://www.googleapis.com/auth/classroom.guardianlinks.students.readonly',
  'https://www.googleapis.com/auth/classroom.profile.emails',
  'https://www.googleapis.com/auth/classroom.profile.photos',
  'https://www.googleapis.com/auth/classroom.push-notifications',
  'https://www.googleapis.com/auth/classroom.rosters',
  'https://www.googleapis.com/auth/classroom.rosters.readonly',
  'https://www.googleapis.com/auth/classroom.student-submissions.me.readonly',
  'https://www.googleapis.com/auth/classroom.student-submissions.students.readonly',
  'https://www.googleapis.com/auth/classroom.topics',
  'https://www.googleapis.com/auth/classroom.topics.readonly',
];

export const auth = sharedAuth;

// Configure GoogleAuthProvider with all Classroom & profile scopes
export const googleProvider = new GoogleAuthProvider();
SCOPES.forEach((scope) => {
  googleProvider.addScope(scope);
});
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

// In-memory token cache (DO NOT store access tokens in localStorage or sessionStorage)
let cachedAccessToken: string | null = null;
let isSigningIn = false;

export const getCachedAccessToken = (): string | null => cachedAccessToken;

export const clearCachedAccessToken = (): void => {
  cachedAccessToken = null;
};

/**
 * Perform Google Sign-In via Firebase Auth Popup and cache OAuth access token in memory
 */
export async function signInWithGoogleReal(): Promise<{
  firebaseUser: FirebaseUser;
  accessToken: string | null;
}> {
  if (!auth) {
    throw new Error('Firebase Auth başlatılamadı.');
  }
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, googleProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Google erişim anahtarı (access token) alınamadı.');
    }
    cachedAccessToken = credential.accessToken;
    return {
      firebaseUser: result.user,
      accessToken: cachedAccessToken,
    };
  } finally {
    isSigningIn = false;
  }
}

/**
 * Perform Google Sign-Out and clear in-memory token
 */
export async function signOutReal(): Promise<void> {
  cachedAccessToken = null;
  if (auth) {
    await firebaseSignOut(auth);
  }
}

/**
 * Listen for auth state changes and manage in-memory cached token
 */
export function initGoogleAuth(
  onUserChanged?: (user: FirebaseUser | null, token: string | null) => void
) {
  if (!auth) {
    if (onUserChanged) onUserChanged(null, null);
    return () => {};
  }

  return onAuthStateChanged(auth, async (user: FirebaseUser | null) => {
    if (!user) {
      cachedAccessToken = null;
    } else if (!cachedAccessToken && !isSigningIn) {
      cachedAccessToken = null;
    }
    if (onUserChanged) {
      onUserChanged(user, cachedAccessToken);
    }
  });
}
