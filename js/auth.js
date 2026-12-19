// auth.js - sign-in, sign-out and account deletion.
// The rest of the app calls ONLY these functions, never Firebase Auth directly,
// so the Android version can swap in native sign-in without other changes.
import { auth } from "./firebase-init.js";
import { isNative } from "./platform.js";
import {
  GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged,
  reauthenticateWithPopup, deleteUser
} from "../vendor/firebase-auth.js";

export function watchUser(callback) {
  return onAuthStateChanged(auth, callback);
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
