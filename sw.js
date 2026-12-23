// sw.js - lets the web app open with no internet. Not used inside the Android app.
// Change CACHE_VERSION whenever you upload new files, so phones pick up the update.
// Phones then show a "New version ready – Reload" bar; tapping Reload switches to the new files.
const CACHE_VERSION = "renewwise-v2.2.4";
const APP_SHELL = [
  "./", "index.html", "styles.css", "manifest.json", "firebase-config.js",
  "privacy.html", "delete-account.html",
  "js/app.js", "js/auth.js", "js/db.js", "js/dates.js", "js/firebase-init.js", "js/notify.js", "js/platform.js",
  "js/i18n.js", "js/presets.js", "js/currency.js", "js/files.js", "js/lock.js", "js/push.js",
  "vendor/firebase-app.js", "vendor/firebase-auth.js", "vendor/firebase-firestore.js", "vendor/firebase-messaging.js",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png"
];

// Download every file fresh from the server (cache: "reload" skips the browser's own short-term cache,
// which could otherwise mix old and new files). The new version then waits until the user taps Reload.
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_VERSION).then(c => c.addAll(APP_SHELL.map(u => new Request(u, { cache: "reload" })))));
});

self.addEventListener("message", event => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Only handle our own files. Firebase/Google traffic goes straight to the network.
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(cached => {
      const network = fetch(req, { cache: "no-cache" }).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => cached || caches.match("index.html"));
      return cached || network; // cached first for speed and offline; refreshed in the background
    })
  );
});

// Push messages sent by the daily Apps Script job (Firebase Cloud Messaging)
self.addEventListener("push", event => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch (e) { payload = { data: { body: event.data && event.data.text() } }; }
  const d = payload.data || {};
  const n = payload.notification || {};
  const title = n.title || d.title || "RenewWise";
  const body = n.body || d.body || "";
  event.waitUntil(self.registration.showNotification(title, {
    body, icon: "icons/icon-192.png", badge: "icons/icon-192.png", tag: "rw-digest", renotify: true,
    data: { url: d.url || "./" }
  }));
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "./";
  event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    if (list.length) return list[0].focus();
    return self.clients.openWindow(url);
  }));
});
