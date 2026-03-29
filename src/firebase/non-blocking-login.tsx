
'use client';
import {
  Auth,
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  // CRITICAL: Call signInAnonymously directly. Do NOT use 'await'.
  // We add a catch block to prevent unhandled promise rejections that crash the app.
  signInAnonymously(authInstance).catch((error) => {
    // Fail silently or handle via state if needed, but don't crash
    console.debug("Auth: Anonymous sign-in failed", error.code);
  });
}

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(authInstance: Auth, email: string, password: string): void {
  // CRITICAL: Call createUserWithEmailAndPassword directly. Do NOT use 'await'.
  createUserWithEmailAndPassword(authInstance, email, password).catch((error) => {
    // The UI handles errors via onAuthStateChanged or local error state emitters if implemented
    console.debug("Auth: Sign-up failed", error.code);
    // Dispatch a custom event for the UI to catch if needed
    window.dispatchEvent(new CustomEvent('firebase-auth-error', { detail: error }));
  });
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): void {
  // CRITICAL: Call signInWithEmailAndPassword directly. Do NOT use 'await'.
  signInWithEmailAndPassword(authInstance, email, password).catch((error) => {
    console.debug("Auth: Sign-in failed", error.code);
    window.dispatchEvent(new CustomEvent('firebase-auth-error', { detail: error }));
  });
}
