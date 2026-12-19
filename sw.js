// sw.js - lets the web app open with no internet. Not used inside the Android app.
// Change CACHE_VERSION whenever you upload new files, so phones pick up the update.
const CACHE_VERSION = "renewwise-v1.0.0";
const APP_SHELL = [
  "./", "index.html", "styles.css", "manifest.json", "firebase-config.js",
  "privacy.html", "delete-account.html",
  "js/app.js", "js/auth.js", "js/db.js", "js/dates.js", "js/firebase-init.js", "js/notify.js", "js/platform.js",
  "vendor/firebase-app.js", "vendor/firebase-auth.js", "vendor/firebase-firestore.js",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_VERSION).then(c => c.addAll(APP_SHELL)).then(() => self.skipWaiting()));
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
      const network = fetch(req).then(res => {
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

self.addEventListener("notificationclick", event => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: "window" }).then(list => {
    if (list.length) return list[0].focus();
    return self.clients.openWindow("./");
  }));
});
