// push.js - push notifications through Firebase Cloud Messaging (free).
// The daily Apps Script job sends the push; this file registers the device to receive it.
// Phase 3 (Android): replace with @capacitor-firebase/messaging or @capacitor/push-notifications.
import { app, db } from "./firebase-init.js";
import { isNative } from "./platform.js";
import { firebaseConfig } from "../firebase-config.js";
import { getMessaging, getToken, deleteToken, isSupported } from "../vendor/firebase-messaging.js";
import { doc, setDoc, deleteDoc, serverTimestamp } from "../vendor/firebase-firestore.js";

const KEY = "rw-push-device";

async function sha(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

export function pushKeyMissing() {
  return !firebaseConfig.vapidKey || String(firebaseConfig.vapidKey).startsWith("PASTE_");
}

export async function pushSupported() {
  if (isNative()) return false; // PHASE 3
  try { return ("serviceWorker" in navigator) && ("Notification" in window) && await isSupported(); } catch (e) { return false; }
}

export function pushEnabledHere(uid) {
  try { const d = JSON.parse(localStorage.getItem(KEY) || "null"); return !!(d && d.uid === uid) && Notification.permission === "granted"; }
  catch (e) { return false; }
}

// Returns "ok" | "unsupported" | "denied" | "nokey" | "error:<message>"
export async function enablePush(uid) {
  if (pushKeyMissing()) return "nokey";
  if (!(await pushSupported())) return "unsupported";
  const perm = await Notification.requestPermission();
  if (perm !== "granted") return "denied";
  try {
    const reg = await navigator.serviceWorker.ready;
    const token = await getToken(getMessaging(app), { vapidKey: firebaseConfig.vapidKey, serviceWorkerRegistration: reg });
    if (!token) return "error:no token";
    const id = await sha(token);
    await setDoc(doc(db, "users", uid, "devices", id), {
      token,
      platform: "web",
      agent: navigator.userAgent.slice(0, 120),
      createdAt: serverTimestamp(),
      lastSeen: serverTimestamp()
    });
    localStorage.setItem(KEY, JSON.stringify({ uid, id }));
    return "ok";
  } catch (err) {
    return "error:" + (err && err.message ? err.message : String(err));
  }
}

export async function disablePush(uid) {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || "null");
    if (d && d.uid === uid) await deleteDoc(doc(db, "users", uid, "devices", d.id));
    await deleteToken(getMessaging(app));
  } catch (e) {}
  try { localStorage.removeItem(KEY); } catch (e) {}
}

// Shows a local test notification through the service worker (checks the phone side works)
export async function testNotification(title, body) {
  const reg = await navigator.serviceWorker.ready;
  return reg.showNotification(title, { body, icon: "icons/icon-192.png", badge: "icons/icon-192.png", tag: "rw-test" });
}
