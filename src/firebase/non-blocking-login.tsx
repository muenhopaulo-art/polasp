'use client';
import {
  Auth,
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from 'firebase/auth';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  signInAnonymously(authInstance).catch((error) => {
    console.debug("Auth: Anonymous sign-in failed", error.code);
  });
}

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(authInstance: Auth, email: string, password: string): void {
  createUserWithEmailAndPassword(authInstance, email, password).catch((error) => {
    console.debug("Auth: Sign-up failed", error.code);
    window.dispatchEvent(new CustomEvent('firebase-auth-error', { detail: error }));
  });
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): void {
  signInWithEmailAndPassword(authInstance, email, password).catch((error) => {
    console.debug("Auth: Sign-in failed", error.code);
    window.dispatchEvent(new CustomEvent('firebase-auth-error', { detail: error }));
  });
}

/** Initiate password reset email (non-blocking). */
export function initiatePasswordReset(authInstance: Auth, email: string): void {
  sendPasswordResetEmail(authInstance, email)
    .then(() => {
      window.dispatchEvent(new CustomEvent('firebase-auth-success', { detail: { message: "Email de recuperação enviado!" } }));
    })
    .catch((error) => {
      console.debug("Auth: Password reset failed", error.code);
      window.dispatchEvent(new CustomEvent('firebase-auth-error', { detail: error }));
    });
}
