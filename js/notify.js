// notify.js - reminders shown on the device.
// Phase 1 (web): when the app is opened, show one notification listing items due today or overdue.
// The daily reminder when the app is closed is a push notification from the Apps Script job. No emails are sent.
// Phase 3 (Android): replace scheduleForItem/cancelForItem with @capacitor/local-notifications
// so reminders fire at the right time even with no internet and the app closed.
import { isNative } from "./platform.js";

export function notificationsSupported() {
  return isNative() || ("Notification" in window);
}

export async function requestPermission() {
  if (isNative()) {
    // PHASE 3: await LocalNotifications.requestPermissions();
    return "granted";
  }
  if (!("Notification" in window)) return "unsupported";
  if (Notification.permission === "granted" || Notification.permission === "denied") return Notification.permission;
  return Notification.requestPermission();
}

// Called when an item is saved or renewed.
export async function scheduleForItem(item) {
  if (isNative()) {
    // PHASE 3: LocalNotifications.schedule({ notifications: [{
    //   id: numericIdFrom(item.id), title: "Renewal due: " + item.name,
    //   body: "Due " + item.dueDate, schedule: { at: new Date(item.remindOn + "T08:00:00") } }] });
  }
  // Web: nothing to schedule; browsers cannot fire timed notifications when closed.
}

export async function cancelForItem(itemId) {
  if (isNative()) {
    // PHASE 3: LocalNotifications.cancel({ notifications: [{ id: numericIdFrom(itemId) }] });
  }
}

// Web: one summary notification per day when the app is opened.
export function showDueSummary(dueItems) {
  if (isNative() || !dueItems.length) return;
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  const todayKey = "rw-notified-" + new Date().toISOString().slice(0, 10);
  try { if (localStorage.getItem(todayKey)) return; localStorage.setItem(todayKey, "1"); } catch (e) {}
  const body = dueItems.slice(0, 5).map(i => i.name + " (" + i.dueDate + ")").join("\n") +
    (dueItems.length > 5 ? "\n+" + (dueItems.length - 5) + " more" : "");
  const title = dueItems.length === 1 ? "1 renewal needs attention" : dueItems.length + " renewals need attention";
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready.then(reg => reg.showNotification(title, { body, icon: "icons/icon-192.png", tag: "rw-due" }));
    } else {
      new Notification(title, { body, icon: "icons/icon-192.png" });
    }
  } catch (e) {}
}
