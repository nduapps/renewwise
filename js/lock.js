// lock.js - optional PIN lock for this device.
// The PIN is never stored: only a salted SHA-256 hash, kept on this phone (localStorage).
// Forgetting the PIN means signing out, which removes the lock. Your data stays safe in Firebase.

const KEY = "rw-lock";
const RELOCK_AFTER_MS = 60 * 1000; // lock again after 1 minute in the background

async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

function read() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } }

export function lockEnabled(uid) { const l = read(); return !!(l && l.hash && (!uid || l.uid === uid)); }

export function validPin(pin) { return /^\d{4,6}$/.test(String(pin || "")); }

export async function setPin(uid, pin) {
  const salt = crypto.getRandomValues(new Uint32Array(4)).join("-");
  localStorage.setItem(KEY, JSON.stringify({ uid, salt, hash: await sha256(salt + ":" + pin) }));
}

export function removePin() { try { localStorage.removeItem(KEY); } catch (e) {} }

let fails = 0, blockedUntil = 0;
// Returns "ok", "wrong" or a number of seconds to wait
export async function checkPin(pin) {
  if (Date.now() < blockedUntil) return Math.ceil((blockedUntil - Date.now()) / 1000);
  const l = read();
  if (!l) return "ok";
  if (await sha256(l.salt + ":" + pin) === l.hash) { fails = 0; return "ok"; }
  fails++;
  if (fails >= 5) { blockedUntil = Date.now() + 30000; fails = 0; return 30; }
  return "wrong";
}

// Calls onLock() when the app comes back after RELOCK_AFTER_MS in the background
export function watchBackground(onLock) {
  let hiddenAt = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) hiddenAt = Date.now();
    else if (hiddenAt && Date.now() - hiddenAt > RELOCK_AFTER_MS) onLock();
  });
}
