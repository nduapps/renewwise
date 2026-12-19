// firebase-init.js - starts Firebase once, with offline storage switched on.
import { initializeApp } from "../vendor/firebase-app.js";
import { getAuth, browserLocalPersistence, setPersistence } from "../vendor/firebase-auth.js";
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

export const auth = getAuth(app);
// Stay signed in after the app is closed, including offline.
setPersistence(auth, browserLocalPersistence).catch(() => {});
