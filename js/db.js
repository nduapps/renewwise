// db.js - everything that reads or writes Firestore.
// Writes are NOT awaited: Firestore saves them on the device at once and syncs when online,
// so the app never freezes while offline.
import { db } from "./firebase-init.js";
import {
  doc, collection, getDoc, getDocs, setDoc, updateDoc, writeBatch,
  onSnapshot, serverTimestamp, query, orderBy
} from "../vendor/firebase-firestore.js";
import { APP_DEFAULTS } from "../firebase-config.js";
import { remindOnFor, remindDatesFor, parseDate } from "./dates.js";
import { detectLang } from "./i18n.js";
import { detectCountry } from "./countries.js";

const userRef = uid => doc(db, "users", uid);
const itemsCol = uid => collection(db, "users", uid, "items");
const itemRef = (uid, id) => doc(db, "users", uid, "items", id);
const paymentsCol = (uid, itemId) => collection(db, "users", uid, "items", itemId, "payments");

function logWriteError(err) {
  console.error("Save failed:", err);
  window.dispatchEvent(new CustomEvent("rw-write-error", { detail: err && err.message ? err.message : String(err) }));
}


// Creates the profile on first sign-in. plan is always "free" here;
// the owner changes their own plan to "owner" in the Firebase console.
export async function ensureUserDoc(user) {
  const ref = userRef(user.uid);
  let snap = null;
  try { snap = await getDoc(ref); } catch (e) { return; } // offline with no cache: try again next time
  if (snap.exists()) return;
  const here = detectCountry() || { name: APP_DEFAULTS.country, currency: APP_DEFAULTS.homeCurrency, tz: APP_DEFAULTS.timeZone };
  await setDoc(ref, {
    email: user.email || "",
    displayName: user.displayName || "",
    plan: "free",
    country: here.name,
    homeCurrency: here.currency,
    timeZone: here.tz,
    language: detectLang(),
    dateFormat: "auto",
    createdAt: serverTimestamp()
  });
}

export function watchProfile(uid, callback) {
  return onSnapshot(userRef(uid), snap => callback(snap.exists() ? snap.data() : null), logWriteError);
}

export function updateProfile(uid, fields) {
  const safe = { ...fields };
  delete safe.plan; // the app can never change the plan
  delete safe.createdAt;
  updateDoc(userRef(uid), safe).catch(logWriteError);
}

// Live list of items. Also reports how many changes are still waiting to sync.
export function watchItems(uid, callback) {
  const q = query(itemsCol(uid), orderBy("dueDate"));
  return onSnapshot(q, { includeMetadataChanges: true }, snap => {
    const items = [];
    let pending = 0;
    snap.forEach(d => {
      if (d.metadata.hasPendingWrites) pending++;
      items.push({ id: d.id, ...d.data(), _pending: d.metadata.hasPendingWrites });
    });
    callback({ items, pending, fromCache: snap.metadata.fromCache });
  }, logWriteError);
}

// The fields saved for an item
function itemRecord(data) {
  const record = {
    name: String(data.name || "").trim(),
    category: data.category || "Other",
    provider: String(data.provider || "").trim(),
    cost: Number(data.cost) || 0,
    currency: (data.currency || APP_DEFAULTS.homeCurrency).toUpperCase(),
    cycle: data.cycle || "annual",
    everyN: Math.max(1, parseInt(data.everyN, 10) || 1),
    anchorDay: data.anchorDay || parseDate(data.dueDate).d,
    dueDate: data.dueDate,
    leadDays: Math.max(0, parseInt(data.leadDays, 10) || 0),
    remindOn: remindOnFor(data.dueDate, data.leadDays),
    reminders: Array.isArray(data.reminders) && data.reminders.length ? data.reminders : [Math.max(0, parseInt(data.leadDays, 10) || 0)],
    autoRenew: !!data.autoRenew,
    paidVia: String(data.paidVia || "").trim(),
    notes: String(data.notes || "").trim(),
    status: data.status || "active",
    isTrial: !!data.isTrial,
    cancelUrl: String(data.cancelUrl || "").trim(),
    updatedAt: serverTimestamp()
  };
  record.remindDates = remindDatesFor(record.dueDate, record.reminders);
  if (Array.isArray(data.checklist)) record.checklist = data.checklist.slice(0, 20);
  return record;
}

// Adds many new items in one step (at most 500), so the list is drawn once. Returns their ids straight away.
export function addItems(uid, list) {
  const batch = writeBatch(db);
  const ids = list.map(data => {
    const ref = doc(itemsCol(uid));
    batch.set(ref, { ...itemRecord(data), createdAt: serverTimestamp(), lastNotified: "" });
    return ref.id;
  });
  batch.commit().catch(logWriteError);
  return ids;
}

// Adds or updates an item. Returns its id straight away.
export function saveItem(uid, data, existingId, existing) {
  const ref = existingId ? itemRef(uid, existingId) : doc(itemsCol(uid));
  const record = itemRecord(data);
  // Price change log: record when the cost or currency of an existing item changes
  if (existing && (Number(existing.cost) !== record.cost || existing.currency !== record.currency)) {
    const hist = Array.isArray(existing.priceHistory) ? existing.priceHistory.slice(-29) : [];
    hist.push({ date: data.today || "", fromCost: Number(existing.cost) || 0, fromCurrency: existing.currency || record.currency,
      toCost: record.cost, toCurrency: record.currency });
    record.priceHistory = hist;
  }
  if (existingId) {
    updateDoc(ref, record).catch(logWriteError);
  } else {
    record.createdAt = serverTimestamp();
    record.lastNotified = "";
    setDoc(ref, record).catch(logWriteError);
  }
  return ref.id;
}

// Logs the payment and moves the item to its next due date in one step.
export function markRenewed(uid, item, payment, newDueDate, opts) {
  const batch = writeBatch(db);
  const payRef = doc(paymentsCol(uid, item.id));
  batch.set(payRef, {
    date: payment.date,
    amount: Number(payment.amount) || 0,
    currency: (payment.currency || item.currency).toUpperCase(),
    note: String(payment.note || "").trim(),
    previousDueDate: item.dueDate,
    createdAt: serverTimestamp()
  });
  const anchorDay = item.cycle === "oneoff" ? parseDate(newDueDate).d : (item.anchorDay || parseDate(item.dueDate).d);
  batch.update(itemRef(uid, item.id), {
    dueDate: newDueDate,
    anchorDay,
    remindOn: remindOnFor(newDueDate, item.leadDays),
    status: "active",
    lastNotified: "",
    remindDates: remindDatesFor(newDueDate, item.reminders && item.reminders.length ? item.reminders : [item.leadDays || 0]),
    ...(opts && opts.endTrial ? { isTrial: false, leadDays: opts.leadDays, reminders: [opts.leadDays],
      remindOn: remindOnFor(newDueDate, opts.leadDays), remindDates: remindDatesFor(newDueDate, [opts.leadDays]) } : {}),
    updatedAt: serverTimestamp()
  });
  batch.commit().catch(logWriteError);
}

export function setStatus(uid, itemId, status) {
  updateDoc(itemRef(uid, itemId), { status, updatedAt: serverTimestamp() }).catch(logWriteError);
}

// Checklist (steps) for an item: [{ text, done }]
export function updateChecklist(uid, itemId, list) {
  updateDoc(itemRef(uid, itemId), { checklist: list.slice(0, 20), updatedAt: serverTimestamp() }).catch(logWriteError);
}

export function watchPayments(uid, itemId, callback) {
  const q = query(paymentsCol(uid, itemId), orderBy("date", "desc"));
  return onSnapshot(q, snap => {
    const list = [];
    snap.forEach(d => list.push({ id: d.id, ...d.data() }));
    callback(list);
  }, logWriteError);
}

export async function deleteItem(uid, itemId) {
  const batch = writeBatch(db);
  try {
    const pays = await getDocs(paymentsCol(uid, itemId));
    pays.forEach(p => batch.delete(p.ref));
  } catch (e) { /* offline with nothing cached: payments removed when online */ }
  batch.delete(itemRef(uid, itemId));
  batch.commit().catch(logWriteError);
}

// Removes every record belonging to the user. Needs internet. Used by "Delete my account and data".
export async function deleteAllUserData(uid) {
  const refs = [];
  const items = await getDocs(itemsCol(uid));
  for (const it of items.docs) {
    const pays = await getDocs(paymentsCol(uid, it.id));
    pays.forEach(p => refs.push(p.ref));
    refs.push(it.ref);
  }
  const devices = await getDocs(collection(db, "users", uid, "devices"));
  devices.forEach(d => refs.push(d.ref));
  refs.push(userRef(uid));
  for (let i = 0; i < refs.length; i += 400) {
    const batch = writeBatch(db);
    refs.slice(i, i + 400).forEach(r => batch.delete(r));
    await batch.commit();
  }
}
