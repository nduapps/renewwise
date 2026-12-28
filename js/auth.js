// auth.js - sign-in, sign-out and account deletion.
// The rest of the app calls ONLY these functions, never Firebase Auth directly,
// so the Android version can swap in native sign-in without other changes.
import { auth, prepareSignInWindow } from "./firebase-init.js";
import { isNative } from "./platform.js";
import {
  GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged,
  reauthenticateWithPopup, deleteUser
} from "../vendor/firebase-auth.js";

// Settles when the sign-in window can open at once (or after 5 seconds, whichever is first).
// iPhones block the window if it opens too long after the tap.
let markReady;
export const signInReady = new Promise(r => { markReady = r; });

export function watchUser(callback) {
  let prepared = false;
  return onAuthStateChanged(auth, user => {
    callback(user);
    if (prepared || isNative()) return;
    prepared = true;
    setTimeout(() => {
      setTimeout(markReady, 5000);
      prepareSignInWindow().then(markReady);
    }, user ? 6000 : 0); // signed in: only needed later, e.g. to delete the account
  });
}

export function currentUser() {
  return auth.currentUser;
}

export async function signIn() {
  if (isNative()) {
    // PHASE 3 (Android): popups do not work inside the Android WebView.
    // Replace with @capacitor-firebase/authentication:
    //   const result = await FirebaseAuthentication.signInWithGoogle();
    //   const credential = GoogleAuthProvider.credential(result.credential.idToken);
    //   await signInWithCredential(auth, credential);
    throw new Error("Native sign-in is added in Phase 3.");
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  return signInWithPopup(auth, provider);
}

export async function signOutUser() {
  return signOut(auth);
}

// Deletes the Firebase Auth account. Firebase requires a recent sign-in,
// so we ask the user to confirm their Google account again if needed.
export async function deleteAuthAccount() {
  const user = auth.currentUser;
  if (!user) return;
  try {
    await deleteUser(user);
  } catch (err) {
    if (err && err.code === "auth/requires-recent-login") {
      if (isNative()) throw err; // PHASE 3: re-authenticate with the native plugin
      await reauthenticateWithPopup(user, new GoogleAuthProvider());
      await deleteUser(user);
    } else {
      throw err;
    }
  }
}
