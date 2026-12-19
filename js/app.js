// app.js - the screens and buttons. Talks to auth.js, db.js, notify.js and dates.js only.
import { configMissing } from "./firebase-init.js";
import { watchUser, signIn, signOutUser, deleteAuthAccount } from "./auth.js";
import {
  ensureUserDoc, watchProfile, updateProfile, watchItems, saveItem, markRenewed,
  setStatus, watchPayments, deleteItem, deleteAllUserData
} from "./db.js";
import { requestPermission, scheduleForItem, cancelForItem, showDueSummary } from "./notify.js";
import { canUseServiceWorker, platformName } from "./platform.js";
import { APP_DEFAULTS } from "../firebase-config.js";
import {
  CYCLES, defaultLeadDays, todayISO, nextDueDate, remindOnFor, isValidISO, bucketFor,
  humanDays, displayDate, occurrencesInNextYear, addMonths
} from "./dates.js";

const APP_VERSION = "1.0.0";

const CATEGORIES = {
  "Professional": "🎓", "Vehicle": "🚗", "Tech/Domains": "🌐", "Software": "💻",
  "Utilities": "💡", "Dues/Society": "🤝", "Personal": "👤", "Other": "📌"
};
const GROUPS = [
  { key: "overdue", label: "Overdue" },
  { key: "week", label: "Due this week" },
  { key: "month", label: "Due this month" },
  { key: "later", label: "Later" }
];

const $ = id => document.getElementById(id);
const state = {
  user: null, profile: null, items: [], pending: 0, fromCache: false,
  unsubs: [], current: null, editingId: null, paymentsUnsub: null
};

// ---------- helpers ----------
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function toast(msg, ms = 2600) {
  const t = $("toast"); t.textContent = msg; t.classList.remove("hidden");
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.add("hidden"), ms);
}
function tz() { return (state.profile && state.profile.timeZone) || APP_DEFAULTS.timeZone; }
function today() { return todayISO(tz()); }
function money(amount, currency) {
  try {
    return new Intl.NumberFormat("en-GB", { style: "currency", currency: currency || "NGN", maximumFractionDigits: 2 }).format(amount || 0);
  } catch (e) { return (currency || "") + " " + Number(amount || 0).toFixed(2); }
}
// Blocks anything that looks like a payment card number (13-19 digits).
function looksLikeCardNumber(text) {
  const digits = String(text || "").replace(/[\s-]/g, "");
  return /\d{13,19}/.test(digits);
}
function cycleLabel(item) {
  if (item.cycle === "months") return "Every " + item.everyN + " month" + (item.everyN > 1 ? "s" : "");
  if (item.cycle === "years") return "Every " + item.everyN + " year" + (item.everyN > 1 ? "s" : "");
  return (CYCLES[item.cycle] || {}).label || item.cycle;
}

// ---------- dialogs + back button ----------
// Each open dialog adds a history entry, so the phone's back button closes it instead of leaving the app.
let closingFromHistory = false;
function openDialog(d) {
  if (d.open) return;
  d.showModal();
  history.pushState({ rwDialog: d.id }, "");
}
function closeDialog(d) {
  if (!d.open) return;
  d.close();
}
document.querySelectorAll("dialog").forEach(d => {
  d.addEventListener("close", () => {
    if (!closingFromHistory && history.state && history.state.rwDialog === d.id) history.back();
    if (d.id === "detailDialog" && state.paymentsUnsub) { state.paymentsUnsub(); state.paymentsUnsub = null; }
  });
  d.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => closeDialog(d)));
});
window.addEventListener("popstate", () => {
  const open = [...document.querySelectorAll("dialog[open]")];
  if (open.length) {
    closingFromHistory = true;
    open[open.length - 1].close();
    closingFromHistory = false;
  }
});

// ---------- sync indicator ----------
function updateSync() {
  const el = $("syncStatus");
  el.classList.remove("online", "offline");
  if (!navigator.onLine) {
    el.textContent = state.pending ? "Offline · " + state.pending + " to sync" : "Offline";
    el.classList.add("offline");
  } else if (state.pending) {
    el.textContent = "Syncing " + state.pending + "…";
  } else {
    el.textContent = "Synced";
    el.classList.add("online");
  }
}
window.addEventListener("online", updateSync);
window.addEventListener("offline", updateSync);
window.addEventListener("rw-write-error", e => toast("Could not save: " + e.detail, 5000));

// ---------- rendering ----------
function fillSelect(sel, options, withAll) {
  sel.innerHTML = (withAll ? '<option value="all">All categories</option>' : "") +
    options.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join("");
}

function render() {
  const t = today();
  const search = $("searchBox").value.trim().toLowerCase();
  const cat = $("categoryFilter").value;
  const status = $("statusFilter").value;

  const active = state.items.filter(i => (i.status || "active") === "active");
  let list = state.items.filter(i => status === "all" || (i.status || "active") === status);
  if (cat !== "all") list = list.filter(i => i.category === cat);
  if (search) list = list.filter(i => [i.name, i.provider, i.notes, i.category].join(" ").toLowerCase().includes(search));

  // Summary
  const totals = {};
  active.forEach(i => {
    const n = occurrencesInNextYear(i, t);
    totals[i.currency] = (totals[i.currency] || 0) + n * (Number(i.cost) || 0);
  });
  const parts = Object.entries(totals).filter(([, v]) => v > 0).map(([c, v]) => money(v, c));
  $("yearTotals").textContent = parts.length ? parts.join(" + ") : money(0, (state.profile && state.profile.homeCurrency) || APP_DEFAULTS.homeCurrency);
  $("countOverdue").textContent = active.filter(i => bucketFor(i.dueDate, t) === "overdue").length;
  $("countWeek").textContent = active.filter(i => bucketFor(i.dueDate, t) === "week").length;
  $("countActive").textContent = active.length;

  // Lists
  const wrap = $("lists");
  if (!list.length) {
    wrap.innerHTML = "";
    $("emptyState").innerHTML = state.items.length
      ? '<p class="muted">Nothing matches these filters.</p>'
      : '<p>No items yet.</p><p class="muted">Tap <strong>+</strong> to add your first licence, subscription or renewal.</p>';
    $("emptyState").classList.remove("hidden");
    return;
  }
  $("emptyState").classList.add("hidden");

  const groups = {};
  if (status === "active") {
    list.forEach(i => { (groups[bucketFor(i.dueDate, t)] ||= []).push(i); });
  } else {
    groups.all = list;
  }
  const groupDefs = status === "active" ? GROUPS : [{ key: "all", label: status === "all" ? "All items" : status[0].toUpperCase() + status.slice(1) }];
  wrap.innerHTML = groupDefs.filter(g => groups[g.key] && groups[g.key].length).map(g => `
    <section class="group ${g.key}">
      <h2>${esc(g.label)} (${groups[g.key].length})</h2>
      ${groups[g.key].map(i => {
        const b = (i.status || "active") === "active" ? bucketFor(i.dueDate, t) : "";
        return `<button class="item ${b}" data-id="${esc(i.id)}">
          <span class="ico">${CATEGORIES[i.category] || "📌"}</span>
          <span class="main">
            <span class="name">${esc(i.name)}${i._pending ? '<span class="pending-dot" title="Waiting to sync"></span>' : ""}</span>
            <span class="meta">${esc(i.provider ? i.provider + " · " : "")}${esc(cycleLabel(i))}${i.autoRenew ? " · auto" : ""}</span>
          </span>
          <span class="right">
            <span class="days">${(i.status || "active") === "active" ? esc(humanDays(i.dueDate, t)) : esc(i.status)}</span><br>
            <span class="cost">${esc(displayDate(i.dueDate))} · ${esc(money(i.cost, i.currency))}</span>
          </span>
        </button>`;
      }).join("")}
    </section>`).join("");
}

$("lists").addEventListener("click", e => {
  const btn = e.target.closest(".item");
  if (btn) openDetail(btn.dataset.id);
});
["searchBox", "categoryFilter", "statusFilter"].forEach(id => $(id).addEventListener("input", render));

// ---------- item form ----------
const form = $("itemForm");
fillSelect($("categorySelect"), Object.keys(CATEGORIES).map(c => [c, CATEGORIES[c] + " " + c]));
fillSelect($("categoryFilter"), Object.keys(CATEGORIES).map(c => [c, c]), true);
fillSelect($("cycleSelect"), Object.entries(CYCLES).map(([k, v]) => [k, v.label]));

function updateFormHelpers(resetLead) {
  const cycle = form.cycle.value;
  $("everyNWrap").classList.toggle("hidden", !(cycle === "months" || cycle === "years"));
  if (resetLead && !form.leadDays.dataset.touched) form.leadDays.value = defaultLeadDays(cycle, form.everyN.value);
  const due = form.dueDate.value;
  $("remindPreview").textContent = isValidISO(due)
    ? "Reminder starts on " + displayDate(remindOnFor(due, form.leadDays.value)) + "."
    : "";
}
form.cycle.addEventListener("change", () => updateFormHelpers(true));
form.everyN.addEventListener("input", () => updateFormHelpers(true));
form.dueDate.addEventListener("input", () => updateFormHelpers(false));
form.leadDays.addEventListener("input", () => { form.leadDays.dataset.touched = "1"; updateFormHelpers(false); });

function openItemForm(item) {
  form.reset();
  delete form.leadDays.dataset.touched;
  $("formError").classList.add("hidden");
  state.editingId = item ? item.id : null;
  $("itemFormTitle").textContent = item ? "Edit item" : "Add item";
  const home = (state.profile && state.profile.homeCurrency) || APP_DEFAULTS.homeCurrency;
  const v = item || { category: "Professional", cycle: "annual", everyN: 1, currency: home, cost: 0, dueDate: "", leadDays: 7 };
  form.name.value = v.name || "";
  form.category.value = v.category || "Other";
  form.provider.value = v.provider || "";
  form.cost.value = v.cost ?? 0;
  form.currency.value = v.currency || home;
  form.cycle.value = v.cycle || "annual";
  form.everyN.value = v.everyN || 1;
  form.dueDate.value = v.dueDate || "";
  form.leadDays.value = v.leadDays ?? defaultLeadDays(v.cycle, v.everyN);
  if (item) form.leadDays.dataset.touched = "1";
  form.autoRenew.checked = !!v.autoRenew;
  form.paidVia.value = v.paidVia || "";
  form.notes.value = v.notes || "";
  updateFormHelpers(false);
  openDialog($("itemDialog"));
  setTimeout(() => form.name.focus(), 50);
}

form.addEventListener("submit", e => {
  e.preventDefault();
  const err = msg => { $("formError").textContent = msg; $("formError").classList.remove("hidden"); };
  const data = Object.fromEntries(new FormData(form).entries());
  data.autoRenew = form.autoRenew.checked;
  if (!data.name.trim()) return err("Please enter a name.");
  if (!isValidISO(data.dueDate)) return err("Please choose the next due or expiry date.");
  if (!/^[A-Za-z]{3}$/.test(data.currency || "")) return err("Currency must be a 3-letter code, e.g. NGN or USD.");
  if (looksLikeCardNumber(data.paidVia) || looksLikeCardNumber(data.notes)) {
    return err("That looks like a card or account number. Please do not store it here; write something like 'GTB card' instead.");
  }
  const existing = state.editingId ? state.items.find(i => i.id === state.editingId) : null;
  if (existing && existing.dueDate !== data.dueDate) data.anchorDay = Number(data.dueDate.slice(8, 10));
  else if (existing) data.anchorDay = existing.anchorDay;
  if (existing) data.status = existing.status;
  const id = saveItem(state.user.uid, data, state.editingId);
  scheduleForItem({ id, ...data, remindOn: remindOnFor(data.dueDate, data.leadDays) });
  closeDialog($("itemDialog"));
  if (existing && state.current && state.current.id === existing.id) closeDialog($("detailDialog"));
  toast(navigator.onLine ? "Saved" : "Saved on this phone. Will sync when online.");
});

$("addBtn").addEventListener("click", () => openItemForm(null));

// ---------- detail ----------
function openDetail(id) {
  const i = state.items.find(x => x.id === id);
  if (!i) return;
  state.current = i;
  const t = today();
  $("detailBody").innerHTML = `
    <div class="detail-head"><span class="ico">${CATEGORIES[i.category] || "📌"}</span>
      <div><h2 style="margin:0">${esc(i.name)}</h2><div class="muted small">${esc(i.category)}${i.provider ? " · " + esc(i.provider) : ""}</div></div></div>
    <dl class="kv">
      <dt>Status</dt><dd>${esc(i.status || "active")}</dd>
      <dt>Due</dt><dd>${esc(displayDate(i.dueDate))} (${esc(humanDays(i.dueDate, t))})</dd>
      <dt>Reminder</dt><dd>${esc(i.leadDays)} day(s) before · from ${esc(displayDate(i.remindOn))}</dd>
      <dt>Cycle</dt><dd>${esc(cycleLabel(i))}</dd>
      <dt>Cost</dt><dd>${esc(money(i.cost, i.currency))}</dd>
      <dt>Auto-renew</dt><dd>${i.autoRenew ? "Yes" : "No"}</dd>
      ${i.paidVia ? `<dt>Paid via</dt><dd>${esc(i.paidVia)}</dd>` : ""}
      ${i.notes ? `<dt>Notes</dt><dd>${esc(i.notes)}</dd>` : ""}
    </dl>`;
  $("archiveBtn").textContent = i.status === "archived" ? "Restore" : "Archive";
  $("cancelItemBtn").textContent = i.status === "cancelled" ? "Restore" : "Cancel item";
  $("paymentList").innerHTML = '<li class="muted">Loading…</li>';
  if (state.paymentsUnsub) state.paymentsUnsub();
  state.paymentsUnsub = watchPayments(state.user.uid, i.id, list => {
    $("paymentList").innerHTML = list.length
      ? list.map(p => `<li><span>${esc(displayDate(p.date))}${p.note ? " · " + esc(p.note) : ""}</span><strong>${esc(money(p.amount, p.currency))}</strong></li>`).join("")
      : '<li class="muted">No payments logged yet.</li>';
  });
  openDialog($("detailDialog"));
}

$("editBtn").addEventListener("click", () => { const i = state.current; closeDialog($("detailDialog")); setTimeout(() => openItemForm(i), 60); });
$("archiveBtn").addEventListener("click", () => {
  const i = state.current; const next = i.status === "archived" ? "active" : "archived";
  setStatus(state.user.uid, i.id, next); if (next !== "active") cancelForItem(i.id);
  closeDialog($("detailDialog")); toast(next === "archived" ? "Archived" : "Restored");
});
$("cancelItemBtn").addEventListener("click", () => {
  const i = state.current; const next = i.status === "cancelled" ? "active" : "cancelled";
  setStatus(state.user.uid, i.id, next); if (next !== "active") cancelForItem(i.id);
  closeDialog($("detailDialog")); toast(next === "cancelled" ? "Marked as cancelled" : "Restored");
});
$("deleteBtn").addEventListener("click", () => {
  const i = state.current;
  if (!confirm("Delete \"" + i.name + "\" and its payment history? This cannot be undone.")) return;
  deleteItem(state.user.uid, i.id); cancelForItem(i.id);
  closeDialog($("detailDialog")); toast("Deleted");
});

// ---------- renew ----------
const renewForm = $("renewForm");
$("renewBtn").addEventListener("click", () => {
  const i = state.current;
  renewForm.reset();
  renewForm.amount.value = i.cost || 0;
  renewForm.currency.value = i.currency;
  renewForm.date.value = today();
  const next = nextDueDate(i);
  renewForm.newDue.value = next || addMonths(i.dueDate, 12);
  $("renewHint").textContent = next
    ? "Moved forward one cycle (" + cycleLabel(i).toLowerCase() + "). You can change it."
    : "One-off item: enter the new expiry date from the renewed document.";
  closeDialog($("detailDialog"));
  setTimeout(() => openDialog($("renewDialog")), 60);
});
renewForm.addEventListener("submit", e => {
  e.preventDefault();
  const i = state.current;
  const newDue = renewForm.newDue.value;
  if (!isValidISO(newDue) || !isValidISO(renewForm.date.value)) { toast("Please check the dates."); return; }
  markRenewed(state.user.uid, i, {
    date: renewForm.date.value, amount: renewForm.amount.value,
    currency: renewForm.currency.value || i.currency, note: renewForm.note.value
  }, newDue);
  scheduleForItem({ ...i, dueDate: newDue, remindOn: remindOnFor(newDue, i.leadDays) });
  closeDialog($("renewDialog"));
  toast("Renewed. Next due " + displayDate(newDue));
});

// ---------- settings ----------
const settingsForm = $("settingsForm");
$("settingsBtn").addEventListener("click", () => {
  const p = state.profile || {};
  settingsForm.country.value = p.country || APP_DEFAULTS.country;
  settingsForm.homeCurrency.value = p.homeCurrency || APP_DEFAULTS.homeCurrency;
  settingsForm.timeZone.value = p.timeZone || APP_DEFAULTS.timeZone;
  settingsForm.emailReminders.checked = p.emailReminders !== false;
  $("accountInfo").textContent = (state.user.email || "") + " · Plan: " + (p.plan || "free");
  $("versionInfo").textContent = "RenewWise " + APP_VERSION + " · " + platformName();
  openDialog($("settingsDialog"));
});
settingsForm.addEventListener("submit", e => {
  e.preventDefault();
  const zone = settingsForm.timeZone.value.trim() || APP_DEFAULTS.timeZone;
  try { new Intl.DateTimeFormat("en-GB", { timeZone: zone }); } catch (err) { toast("Unknown time zone. Example: Africa/Lagos"); return; }
  const cur = settingsForm.homeCurrency.value.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(cur)) { toast("Currency must be a 3-letter code."); return; }
  updateProfile(state.user.uid, {
    country: settingsForm.country.value.trim(), homeCurrency: cur, timeZone: zone,
    emailReminders: settingsForm.emailReminders.checked
  });
  closeDialog($("settingsDialog")); toast("Settings saved");
});
$("notifyBtn").addEventListener("click", async () => {
  const r = await requestPermission();
  toast(r === "granted" ? "Notifications allowed" : r === "unsupported" ? "Not supported on this browser" : "Notifications not allowed");
});
$("signOutBtn").addEventListener("click", async () => {
  if (!confirm("Sign out? Data waiting to sync on this phone may be lost if you sign out while offline.")) return;
  closeDialog($("settingsDialog")); await signOutUser();
});
$("deleteAccountBtn").addEventListener("click", async () => {
  if (!navigator.onLine) { toast("Connect to the internet to delete your account."); return; }
  const typed = prompt("This permanently deletes your account and ALL your items and payments.\nType DELETE to confirm.");
  if (typed !== "DELETE") return;
  try {
    toast("Deleting…", 10000);
    stopWatching();
    await deleteAllUserData(state.user.uid);
    await deleteAuthAccount();
    closeDialog($("settingsDialog"));
    toast("Your account and data have been deleted.", 5000);
  } catch (err) {
    console.error(err);
    toast("Deletion did not finish: " + (err.message || err) + ". Please try again.", 6000);
  }
});

// ---------- sign in / out ----------
$("signInBtn").addEventListener("click", async () => {
  if (configMissing) { toast("Add your Firebase settings to firebase-config.js first.", 5000); return; }
  if (!navigator.onLine) { toast("First sign-in needs internet."); return; }
  try { await signIn(); } catch (err) {
    if (err && err.code !== "auth/popup-closed-by-user") toast("Sign-in failed: " + (err.message || err), 6000);
  }
});

function stopWatching() { state.unsubs.forEach(u => { try { u(); } catch (e) {} }); state.unsubs = []; }

function showSignedIn(on) {
  $("signedIn").classList.toggle("hidden", !on);
  $("signedOut").classList.toggle("hidden", on);
  $("addBtn").classList.toggle("hidden", !on);
  $("settingsBtn").classList.toggle("hidden", !on);
}

let summaryShown = false;
watchUser(async user => {
  stopWatching();
  state.user = user;
  if (!user) { state.items = []; state.profile = null; showSignedIn(false); updateSync(); return; }
  showSignedIn(true);
  ensureUserDoc(user).catch(err => console.warn("Profile check:", err));
  state.unsubs.push(watchProfile(user.uid, p => { state.profile = p; render(); }));
  state.unsubs.push(watchItems(user.uid, ({ items, pending, fromCache }) => {
    state.items = items; state.pending = pending; state.fromCache = fromCache;
    render(); updateSync();
    if (!summaryShown && items.length) {
      summaryShown = true;
      const t = today();
      showDueSummary(items.filter(i => (i.status || "active") === "active" && i.remindOn <= t));
    }
  }));
});

// ---------- start ----------
if (configMissing) {
  $("syncStatus").textContent = "Setup needed";
  toast("Setup needed: paste your Firebase config into firebase-config.js", 6000);
}
updateSync();
if (canUseServiceWorker()) {
  navigator.serviceWorker.register("sw.js").catch(err => console.warn("Service worker:", err));
}
