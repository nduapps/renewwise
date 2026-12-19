// platform.js - tells the rest of the app whether it is running on the web or inside the Android app.
// Phase 3: when wrapped with Capacitor, window.Capacitor exists and isNativePlatform() returns true.

export function isNative() {
  try {
    return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  } catch (e) {
    return false;
  }
}

export function platformName() {
  if (isNative()) {
    try { return window.Capacitor.getPlatform(); } catch (e) { return "native"; }
  }
  return "web";
}

// Service worker is for the web only. Inside the Android app the files are already on the phone.
export function canUseServiceWorker() {
  return !isNative() && "serviceWorker" in navigator &&
    (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1");
}
