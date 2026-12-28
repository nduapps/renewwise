// firebase-init.js - starts Firebase once, with offline storage switched on.
import { initializeApp } from "../vendor/firebase-app.js";
import {
  initializeAuth, browserLocalPersistence, indexedDBLocalPersistence, browserPopupRedirectResolver
} from "../vendor/firebase-auth.js";
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager
} from "../vendor/firebase-firestore.js";
import { firebaseConfig } from "../firebase-config.js";

export const configMissing = String(firebaseConfig.apiKey || "").startsWith("PASTE_");

export const app = initializeApp(firebaseConfig);

// Firestore keeps a full copy of your data on the device (IndexedDB),
// so reading and saving work with no internet and sync later.
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
});

// On phones, Firebase normally downloads its sign-in window helper from Google BEFORE it says who is signed in,
// which kept the screen waiting at every start. Here that download is left until after the app has opened.
class QuickResolver extends browserPopupRedirectResolver {
  get _shouldInitProactively() { return false; }
}
// browserLocalPersistence: stay signed in after the app is closed, including offline.
export const auth = initializeAuth(app, {
  persistence: [browserLocalPersistence, indexedDBLocalPersistence],
  popupRedirectResolver: QuickResolver
});
// Gets the sign-in window ready in the background, so tapping "Sign in with Google" opens it at once.
export function prepareSignInWindow() {
  try { return auth._popupRedirectResolver._initialize(auth).catch(() => {}); } catch (e) { return Promise.resolve(); }
}
