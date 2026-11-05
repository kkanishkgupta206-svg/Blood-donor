import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithRedirect, 
  getRedirectResult, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  sendPasswordResetEmail,
  User
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc,
  collection,
  getDocs,
  onSnapshot,
  addDoc,
  deleteDoc,
  query,
  where
} from 'firebase/firestore';

// Read config from Vite environment variables (VITE_FIREBASE_*)
// Falls back to user's provided Firebase project credentials for immediate out-of-the-box operation
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCiShJZuJoyrJLo4tj45pOqdB1berM9P0E",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "blood-donor-finder-52954.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "blood-donor-finder-52954",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "blood-donor-finder-52954.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "914628714891",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:914628714891:web:dbb5771ac5bd9b55340f8e"
};

// Initialize Firebase singleton
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

/**
 * Transforms Firebase Auth error codes into clear, actionable messages
 */
export function formatFirebaseAuthError(err: any): string {
  if (!err) return 'An unexpected error occurred.';
  const code: string = err.code || '';
  const rawMsg: string = err.message || '';

  if (code === 'auth/popup-closed-by-user') {
    return 'Google login cancelled: The popup window was closed before completing sign in.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Popup blocked: Your browser blocked the Google popup window. Attempting redirect fallback...';
  }
  if (code === 'auth/unauthorized-domain') {
    const domain = typeof window !== 'undefined' ? window.location.hostname : 'current domain';
    return `Unauthorized domain: "${domain}" is not in your Firebase Authorized Domains list. Please add it in Firebase Console > Authentication > Settings > Authorized domains.`;
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error: Unable to connect to Firebase. Please check your internet connection.';
  }
  if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
    return 'Incorrect email or password. Please verify your credentials and try again.';
  }
  if (code === 'auth/user-not-found') {
    return 'No account exists with this email address. Please click "Create account" to register.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account already exists with this email address. Please switch to "Log in".';
  }
  if (code === 'auth/weak-password') {
    return 'Password is too weak. Please enter at least 8 characters with letters and numbers.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'This sign-in method is not enabled in your Firebase Console. Please enable Google / Email-Password under Authentication > Sign-in method.';
  }
  if (code === 'auth/invalid-email') {
    return 'The email address is improperly formatted.';
  }
  return rawMsg || 'An error occurred during authentication. Please try again.';
}

export {
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  getDocs,
  onSnapshot,
  addDoc,
  deleteDoc,
  query,
  where
};
export type { User };
