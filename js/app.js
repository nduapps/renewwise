// app.js - screens and buttons. Talks to the other modules only.
import { configMissing } from "./firebase-init.js";
import { watchUser, signInReady, signIn, signOutUser, deleteAuthAccount } from "./auth.js";
import {
  ensureUserDoc, watchProfile, updateProfile, watchItems, saveItem, addItems, markRenewed,
  setStatus, watchPayments, deleteItem, deleteAllUserData, updateChecklist
} from "./db.js";
import { requestPermission, scheduleForItem, cancelForItem, showDueSummary } from "./notify.js";
import { canUseServiceWorker, platformName } from "./platform.js";
import { APP_DEFAULTS } from "../firebase-config.js";
import {
  CYCLES, defaultLeadDays, todayISO, nextDueDate, remindOnFor, isValidISO, bucketFor,
  humanDays, displayDate, occurrencesInNextYear, addMonths, parseReminders, remindDatesFor, plainDigits, addDays
} from "./dates.js";
import {
  t, tList, tPreset, setLang, getLang, hasLang, loadLang, locale, lower, countryLabel, applyI18n, detectLang, LANG_LIST
} from "./i18n.js";
import { TEMPLATE_GROUPS } from "./presets.js";
import { COUNTRIES, countryByName, detectCountry } from "./countries.js";
import { loadRates, cachedRates, toHome, homePerUnit } from "./currency.js";
import { buildIcs, buildCsv, googleCalendarUrl, download } from "./files.js";
import { lockEnabled, setPin, removePin, checkPin, validPin, watchBackground } from "./lock.js";
import { enablePush, pushEnabledHere, pushSupported, pushKeyMissing, testNotification } from "./push.js";

const APP_VERSION = "2.3.9";

const CATEGORIES = {
  "Professional": ["🎓", "catProfessional"], "Vehicle": ["🚗", "catVehicle"], "Tech/Domains": ["🌐", "catTech"],
  "Software": ["💻", "catSoftware"], "Utilities": ["💡", "catUtilities"], "Dues/Society": ["🤝", "catDues"],
  "Personal": ["👤", "catPersonal"], "Plans": ["🎯", "catPlans"], "Other": ["📌", "catOther"]
};
const isPlan = i => i && i.category === "Plans";
const isOneOffPlan = i => isPlan(i) && i.cycle === "oneoff";
const isPremiumPlan = () => ["owner", "premium"].includes(P().plan);
// Same rule as the daily script: several reminders -> on each reminder date, then daily from the last one
function reminderDueToday(i, td) {
  if ((i.status || "active") !== "active") return false;
  const dates = Array.isArray(i.remindDates) ? [...i.remindDates].sort() : [];
  if (dates.length <= 1) return (i.remindOn || i.dueDate) <= td;
  return dates.includes(td) || td >= dates[dates.length - 1];
}
function remindersOf(i) { return Array.isArray(i.reminders) && i.reminders.length ? i.reminders : [Number(i.leadDays) || 0]; }
const CYCLE_KEYS = { weekly: "cyWeekly", monthly: "cyMonthly", quarterly: "cyQuarterly", annual: "cyAnnual", months: "cyMonths", years: "cyYears", oneoff: "cyOneoff" };
const GROUPS = [["overdue", "grpOverdue"], ["week", "grpWeek"], ["month", "grpMonth"], ["later", "grpLater"]];

const $ = id => document.getElementById(id);
const state = {
  user: null, profile: null, items: [], pending: 0, unsubs: [], current: null, editingId: null,
  paymentsUnsub: null, rates: null, locked: false, renewMode: "renew", pinStep: null, pinFirst: "",
  authKnown: false,    // Firebase has told us who is signed in
  itemsLoaded: false,  // there is a list to show
  provisional: false   // showing the list saved last time, until Firebase confirms the user
};

// ---------- helpers ----------
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function toast(msg, ms = 2600) {
  const el = $("toast"), open = [...document.querySelectorAll("dialog[open]")].pop();
  (open || document.body).appendChild(el); // an open window covers everything outside it
  el.textContent = msg; el.classList.remove("hidden");
  clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.add("hidden"), ms);
}
const P = () => state.profile || {};
function tz() { return P().timeZone || (detectCountry() || {}).tz || APP_DEFAULTS.timeZone; }
function home() { return P().homeCurrency || (detectCountry() || {}).currency || APP_DEFAULTS.homeCurrency; }
function today() { return todayISO(tz()); }
function fmtDate(iso) { return displayDate(iso, locale(), P().dateFormat || "auto"); }
function money(amount, currency) {
  try {
    return new Intl.NumberFormat(locale(), { style: "currency", currency: currency || "NGN", maximumFractionDigits: 2 }).format(amount || 0);
  } catch (e) { return (currency || "") + " " + Number(amount || 0).toFixed(2); }
}
function looksLikeCardNumber(text) { return /\d{13,19}/.test(plainDigits(text).replace(/[\s-]/g, "")); }
function cycleLabel(item) {
  const n = item.everyN || 1;
  if (item.cycle === "oneoff" && item.category === "Plans") return t("cyOneoffPlan");
  if (item.cycle === "months") return n > 1 ? t("everyNMonths", { n }) : t("every1Month");
  if (item.cycle === "years") return n > 1 ? t("everyNYears", { n }) : t("every1Year");
  return t(CYCLE_KEYS[item.cycle] || "cyAnnual");
}
function catIcon(c) { return (CATEGORIES[c] || CATEGORIES.Other)[0]; }
function catName(c) { return t((CATEGORIES[c] || CATEGORIES.Other)[1]); }
function inHome(amount, cur) { return toHome(amount, cur, home(), state.rates && state.rates.rates, P().rateOverrides); }

// ---------- dialogs + back button ----------
let closingFromHistory = false, ownBack = false;
function openDialog(d) { if (d.open) return; d.showModal(); history.pushState({ rwDialog: d.id }, ""); }
function closeDialog(d) { if (d.open) d.close(); }
document.querySelectorAll("dialog").forEach(d => {
  d.addEventListener("close", () => {
    if (!closingFromHistory && history.state && history.state.rwDialog === d.id) { ownBack = true; history.back(); }
    if (d.id === "detailDialog" && state.paymentsUnsub) { state.paymentsUnsub(); state.paymentsUnsub = null; }
  });
  d.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => closeDialog(d)));
});
window.addEventListener("popstate", () => {
  if (ownBack) { ownBack = false; return; } // our own tidying up after a window closed, not the Back button
  const open = [...document.querySelectorAll("dialog[open]")];
  if (open.length) { closingFromHistory = true; open[open.length - 1].close(); closingFromHistory = false; }
});

// ---------- language ----------
function sel(el, opts, withAll) {
  const v = el.value;
  el.innerHTML = (withAll ? `<option value="all">${esc(t("allCategories"))}</option>` : "") +
    opts.map(([val, label]) => `<option value="${esc(val)}">${esc(label)}</option>`).join("");
  if (v) el.value = v;
}
// Over 240 countries in the order of the current language: filled when Settings opens, so the app still starts quickly
function fillCountries() {
  const order = new Intl.Collator(locale()).compare;
  sel($("countrySelect"), [...COUNTRIES.map(c => [c.name, countryLabel(c.code, c.name)]).sort((a, b) => order(a[1], b[1])), ["Other", t("otherCountry")]]);
}
function fillStaticLists() {
  sel($("categorySelect"), Object.keys(CATEGORIES).map(c => [c, catIcon(c) + " " + catName(c)]));
  sel($("categoryFilter"), Object.keys(CATEGORIES).map(c => [c, catName(c)]), true);
  if (!$("categoryFilter").value) $("categoryFilter").value = "all";
  sel($("cycleSelect"), Object.keys(CYCLES).map(k => [k, t(CYCLE_KEYS[k])]));
  if ($("countrySelect").options.length) fillCountries();
  [$("languageSelect"), $("welcomeLang")].forEach(el => sel(el, LANG_LIST.map(l => [l[0], l[1]])));
  $("welcomeLang").value = getLang();
  $("currencyList").innerHTML = [...new Set(COUNTRIES.map(c => c.currency))].sort().map(c => `<option value="${c}">`).join("");
  try {
    const zones = Intl.supportedValuesOf ? Intl.supportedValuesOf("timeZone") : [];
    $("tzList").innerHTML = zones.map(z => `<option value="${esc(z)}">`).join("");
  } catch (e) {}
}
let langWanted = "";
function applyLanguage(code) {
  langWanted = code;
  if (hasLang(code)) { showLanguage(code); return Promise.resolve(true); }
  // Not on screen yet: fetch it, and keep the present language if that fails or another one is chosen meanwhile
  return loadLang(code).then(ok => {
    if (ok && langWanted === code) showLanguage(code);
    return ok;
  });
}
function showLanguage(code) {
  setLang(code);
  applyI18n();
  fillStaticLists();
  updateSync();
  render();
}
function rememberLang(code) { try { localStorage.setItem("rw-lang", code); } catch (e) {} }
// Picks a language from a list; goes back to the present one if it cannot be fetched
async function chooseLanguage(select) {
  const ok = await applyLanguage(select.value);
  if (!ok) { select.value = getLang(); toast(t("offline")); }
  return ok;
}
$("welcomeLang").addEventListener("change", async e => { if (await chooseLanguage(e.target)) rememberLang(getLang()); });

// ---------- sync indicator ----------
function updateSync() {
  const el = $("syncStatus");
  el.classList.remove("online", "offline");
  if (configMissing) { el.textContent = t("setupShort"); return; }
  if (!navigator.onLine) { el.textContent = state.pending ? t("offlinePending", { n: state.pending }) : t("offline"); el.classList.add("offline"); }
  else if (state.provisional) el.textContent = t("loading");
  else if (state.pending) el.textContent = t("syncing", { n: state.pending });
  else { el.textContent = t("synced"); el.classList.add("online"); }
}
window.addEventListener("online", () => { updateSync(); refreshRates(false); });
window.addEventListener("offline", updateSync);
window.addEventListener("rw-write-error", e => toast(t("couldNotSave", { msg: e.detail }), 5000));

// ---------- exchange rates ----------
async function refreshRates(force) {
  if (!state.user) return;
  const data = await loadRates(home(), force);
  if (data) state.rates = data;
  render();
  if (force) toast(data && Date.now() - data.time < 60000 ? t("ratesUpdated") : t("ratesFailed"));
  if ($("settingsDialog").open) fillRatesSection();
}

// ---------- rendering ----------
function render() {
  if (!state.user || !state.itemsLoaded) return;
  const td = today();
  const search = $("searchBox").value.trim().toLocaleLowerCase(locale());
  const cat = $("categoryFilter").value || "all";
  const status = $("statusFilter").value;
  const active = state.items.filter(i => (i.status || "active") === "active");

  // Summary: per-currency totals plus one converted total in the home currency
  const per = {}; let homeTotal = 0, unknown = false;
  active.forEach(i => {
    const amt = occurrencesInNextYear(i, td) * (Number(i.cost) || 0);
    if (!amt) return;
    per[i.currency] = (per[i.currency] || 0) + amt;
    const h = inHome(amt, i.currency);
    if (h === null) unknown = true; else homeTotal += h;
  });
  const curs = Object.keys(per);
  if (!curs.length) { $("yearTotal").textContent = money(0, home()); $("yearBreakdown").textContent = ""; }
  else if (curs.length === 1 && curs[0] === home()) { $("yearTotal").textContent = money(per[home()], home()); $("yearBreakdown").textContent = ""; }
  else {
    $("yearTotal").textContent = unknown ? curs.map(c => money(per[c], c)).join(" + ") : "≈ " + money(homeTotal, home());
    $("yearBreakdown").textContent = unknown ? "" : curs.map(c => money(per[c], c)).join(" + ");
  }
  $("countOverdue").textContent = active.filter(i => bucketFor(i.dueDate, td) === "overdue").length;
  $("countWeek").textContent = active.filter(i => bucketFor(i.dueDate, td) === "week").length;
  $("countTrials").textContent = active.filter(i => i.isTrial).length;
  $("countActive").textContent = active.length;

  renderAttention(td);

  let list = state.items.filter(i => status === "all" || (i.status || "active") === status);
  if (cat !== "all") list = list.filter(i => i.category === cat);
  if (search) list = list.filter(i => [i.name, i.provider, i.notes, i.category, catName(i.category)].join(" ").toLocaleLowerCase(locale()).includes(search));

  const wrap = $("lists");
  if (!list.length) {
    wrap.innerHTML = "";
    $("emptyState").innerHTML = state.items.length ? `<p class="muted">${esc(t("noMatch"))}</p>`
      : `<p>${esc(t("emptyTitle"))}</p><p class="muted">${esc(t("emptyText"))}</p>`;
    $("emptyState").classList.remove("hidden");
    return;
  }
  $("emptyState").classList.add("hidden");

  const groups = {};
  let defs;
  if (status === "active") { list.forEach(i => { (groups[bucketFor(i.dueDate, td)] ||= []).push(i); }); defs = GROUPS; }
  else { groups.all = list; defs = [["all", status === "all" ? "grpAll" : ({ archived: "statusArchived", cancelled: "statusCancelled", done: "statusDone" })[status]]]; }

  wrap.innerHTML = defs.filter(([k]) => groups[k] && groups[k].length).map(([k, label]) => `
    <section class="group ${k}">
      <h2>${esc(t(label))} (${groups[k].length})</h2>
      ${groups[k].map(i => {
        const isActive = (i.status || "active") === "active";
        const b = isActive ? bucketFor(i.dueDate, td) : "";
        const statusText = isActive ? humanDays(i.dueDate, td, t) : t(({ archived: "archived", cancelled: "markedCancelled", done: "markedDone" })[i.status] || "archived");
        const steps = Array.isArray(i.checklist) && i.checklist.length ? ` · ✓ ${i.checklist.filter(s => s.done).length}/${i.checklist.length}` : "";
        return `<button class="item ${b}" data-id="${esc(i.id)}">
          <span class="ico">${catIcon(i.category)}</span>
          <span class="main">
            <span class="name">${esc(i.name)}${i.isTrial ? `<span class="badge">${esc(t("trialBadge"))}</span>` : ""}${i._pending ? '<span class="pending-dot"></span>' : ""}</span>
            <span class="meta">${esc(i.provider ? i.provider + " · " : "")}${esc(cycleLabel(i))}${i.autoRenew ? " · " + esc(t("auto")) : ""}${esc(steps)}</span>
          </span>
          <span class="right">
            <span class="days">${esc(statusText)}</span><br>
            <span class="cost">${esc(fmtDate(i.dueDate))} · ${esc(money(i.cost, i.currency))}</span>
          </span>
        </button>`;
      }).join("")}
    </section>`).join("");
}

// "Needs attention" panel: items whose reminder has arrived, most urgent first (shown to every user;
// phone push notifications are the only other reminder; no emails are sent)
function renderAttention(td) {
  const due = state.items.filter(i => reminderDueToday(i, td)).sort((a, b) => a.dueDate < b.dueDate ? -1 : 1);
  $("attention").classList.toggle("hidden", !due.length);
  if (!due.length) return;
  $("attentionTitle").textContent = "🔔 " + t("needsAttention", { n: due.length });
  $("attentionList").innerHTML = due.slice(0, 5).map(i => `<li data-id="${esc(i.id)}" class="${bucketFor(i.dueDate, td)}">
    <span>${catIcon(i.category)} ${esc(i.name)}</span><span class="when">${esc(humanDays(i.dueDate, td, t))}</span></li>`).join("");
  $("attentionMore").textContent = due.length > 5 ? t("andMore", { n: due.length - 5 }) : "";
}
$("attentionList").addEventListener("click", e => { const li = e.target.closest("li"); if (li) openDetail(li.dataset.id); });

$("lists").addEventListener("click", e => { const b = e.target.closest(".item"); if (b) openDetail(b.dataset.id); });
["searchBox", "categoryFilter", "statusFilter"].forEach(id => $(id).addEventListener("input", render));

// ---------- item form ----------
const form = $("itemForm");
let templates = [], services = [];
const nm = x => (x && typeof x === "object") ? (x[getLang()] || tPreset(x.en)) : tPreset(x);   // name in the current language
const asItem = x => typeof x === "string" ? { name: x } : x;

// Level 1: Template type. Level 2: Template (subheading). Level 3: Service / item.
function fillTemplates() {
  $("templateGroup").innerHTML = `<option value="">${esc(t("templateNone"))}</option>` +
    TEMPLATE_GROUPS.map(g => `<option value="${esc(g.key)}">${esc(nm(g.name))}</option>`).join("");
  $("templateSelect").innerHTML = ""; $("serviceSelect").innerHTML = "";
  $("templateItemWrap").classList.add("hidden"); $("serviceWrap").classList.add("hidden");
  templates = []; services = [];
}
function applyTemplate(tp, it) {
  const v = { ...tp, ...(it || {}) };
  form.category.value = v.category || "Other";
  form.cycle.value = v.cycle || "annual";
  form.everyN.value = v.everyN || 1;
  form.leadDays.value = (v.reminders || [defaultLeadDays(v.cycle, v.everyN)]).join(", ");
  form.leadDays.dataset.touched = "1";
  form.currency.value = v.currency || home();
  form.provider.value = (it && it.provider) || "";
  form.cancelUrl.value = (it && it.cancelUrl) || "";
  state.templateChecklist = v.checklist ? v.checklist.map(text => ({ text: nm(text), done: false })) : null;
  updateFormHelpers(false);
}
$("templateGroup").addEventListener("change", () => {
  const g = TEMPLATE_GROUPS.find(x => x.key === $("templateGroup").value);
  templates = g ? g.templates : [];
  $("templateSelect").innerHTML = `<option value="">${esc(t("templateChoose"))}</option>` +
    templates.map((tp, i) => `<option value="${i}">${esc(nm(tp.name))}</option>`).join("");
  $("templateItemWrap").classList.toggle("hidden", !g);
  $("serviceWrap").classList.add("hidden"); services = [];
});
$("templateSelect").addEventListener("change", () => {
  const tp = templates[Number($("templateSelect").value)];
  const here = (countryByName(P().country) || {}).code;
  services = tp && tp.items ? tp.items.map(asItem).filter(i => (!i.only || i.only === here) && (!i.not || i.not !== here)) : [];
  $("serviceSelect").innerHTML = `<option value="">${esc(t("templateChoose"))}</option>` +
    services.map((it, i) => `<option value="${i}">${esc(nm(it.name))}</option>`).join("");
  $("serviceWrap").classList.toggle("hidden", !services.length);
  if (!tp) return;
  applyTemplate(tp, null);
  if (tp.custom) { form.name.value = ""; form.name.focus(); }
  else if (!form.name.value || state.nameFromTemplate) { form.name.value = nm(tp.name); state.nameFromTemplate = true; }
});
$("serviceSelect").addEventListener("change", () => {
  const tp = templates[Number($("templateSelect").value)];
  const it = services[Number($("serviceSelect").value)];
  if (!tp || !it) return;
  applyTemplate(tp, it);
  form.name.value = nm(it.name); state.nameFromTemplate = true;
  form.dueDate.focus();
});
form.name.addEventListener("input", () => { state.nameFromTemplate = false; });

function updateFormHelpers(resetLead) {
  const cycle = form.cycle.value, trial = form.isTrial.checked;
  $("everyNWrap").classList.toggle("hidden", !(cycle === "months" || cycle === "years"));
  const plan = form.category.value === "Plans";
  $("costLabel").textContent = t(trial ? "costAfterTrial" : plan ? "budget" : "cost");
  $("dueLabel").textContent = t(trial ? "trialEnds" : plan ? "targetDate" : "dueDate");
  if (resetLead && !form.leadDays.dataset.touched) form.leadDays.value = plan ? "90, 30, 7" : String(defaultLeadDays(cycle, form.everyN.value, trial));
  const due = form.dueDate.value, rem = parseReminders(form.leadDays.value);
  $("remindPreview").textContent = isValidISO(due) && rem
    ? t(rem.length > 1 ? "remindersPreview" : "remindPreview", { date: fmtDate(remindOnFor(due, rem[0])), dates: remindDatesFor(due, rem).map(fmtDate).join(", ") }) : "";
}
form.cycle.addEventListener("change", () => updateFormHelpers(true));
form.category.addEventListener("change", () => updateFormHelpers(true));
form.everyN.addEventListener("input", () => updateFormHelpers(true));
form.isTrial.addEventListener("change", () => { delete form.leadDays.dataset.touched; updateFormHelpers(true); });
form.dueDate.addEventListener("input", () => updateFormHelpers(false));
form.leadDays.addEventListener("input", () => { form.leadDays.dataset.touched = "1"; updateFormHelpers(false); });

function openItemForm(item) {
  form.reset();
  delete form.leadDays.dataset.touched;
  $("formError").classList.add("hidden");
  state.editingId = item ? item.id : null;
  $("itemFormTitle").textContent = t(item ? "editItem" : "addItem");
  $("templateWrap").classList.toggle("hidden", !!item);
  fillTemplates();
  const v = item || { category: "Professional", cycle: "annual", everyN: 1, currency: home(), cost: 0, dueDate: "", leadDays: 7 };
  form.name.value = v.name || "";
  form.category.value = v.category || "Other";
  form.provider.value = v.provider || "";
  form.isTrial.checked = !!v.isTrial;
  form.cost.value = v.cost ?? 0;
  form.currency.value = v.currency || home();
  form.cycle.value = v.cycle || "annual";
  form.everyN.value = v.everyN || 1;
  form.dueDate.value = v.dueDate || "";
  form.leadDays.value = item ? remindersOf(item).join(", ") : String(defaultLeadDays(v.cycle, v.everyN));
  if (item) form.leadDays.dataset.touched = "1";
  state.templateChecklist = null; state.nameFromTemplate = false;
  form.autoRenew.checked = !!v.autoRenew;
  form.paidVia.value = v.paidVia || "";
  form.cancelUrl.value = v.cancelUrl || "";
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
  data.isTrial = form.isTrial.checked;
  data.currency = (data.currency || "").toUpperCase();
  if (!data.name.trim()) return err(t("errName"));
  if (!isValidISO(data.dueDate)) return err(t("errDate"));
  if (!/^[A-Z]{3}$/.test(data.currency)) return err(t("errCurrency"));
  if (looksLikeCardNumber(data.paidVia) || looksLikeCardNumber(data.notes)) return err(t("errCard"));
  if (data.cancelUrl && !/^https:\/\/\S+$/i.test(data.cancelUrl.trim())) return err(t("errUrl"));
  const rem = parseReminders(data.leadDays);
  if (!rem) return err(t("errReminders"));
  data.reminders = rem; data.leadDays = rem[0];
  if (!state.editingId && state.templateChecklist) data.checklist = state.templateChecklist;
  const existing = state.editingId ? state.items.find(i => i.id === state.editingId) : null;
  if (existing && existing.dueDate !== data.dueDate) data.anchorDay = Number(data.dueDate.slice(8, 10));
  else if (existing) data.anchorDay = existing.anchorDay;
  if (existing) data.status = existing.status;
  data.today = today();
  const id = saveItem(state.user.uid, data, state.editingId, existing);
  scheduleForItem({ id, ...data, remindOn: remindOnFor(data.dueDate, data.leadDays) });
  closeDialog($("itemDialog"));
  toast(navigator.onLine ? t("saved") : t("savedOffline"));
});
$("addBtn").addEventListener("click", () => openItemForm(null));

// ---------- detail ----------
function openDetail(id) {
  const i = state.items.find(x => x.id === id);
  if (!i) return;
  state.current = i;
  const td = today();
  const h = i.currency !== home() ? inHome(i.cost, i.currency) : null;
  $("detailBody").innerHTML = `
    <div class="detail-head"><span class="ico">${catIcon(i.category)}</span>
      <div><h2 style="margin:0">${esc(i.name)}${i.isTrial ? `<span class="badge">${esc(t("trialBadge"))}</span>` : ""}</h2>
      <div class="muted small">${esc(catName(i.category))}${i.provider ? " · " + esc(i.provider) : ""}</div></div></div>
    <dl class="kv">
      <dt>${esc(t("status"))}</dt><dd>${esc(t(({ archived: "statusArchived", cancelled: "statusCancelled", done: "statusDone" })[i.status] || "statusActive"))}</dd>
      <dt>${esc(t(isPlan(i) ? "targetDate" : "due"))}</dt><dd>${esc(fmtDate(i.dueDate))} (${esc(humanDays(i.dueDate, td, t))})</dd>
      ${i.isTrial ? `<dt>${esc(t("trialLbl"))}</dt><dd>${esc(t("trialText", { date: fmtDate(i.dueDate), price: money(i.cost, i.currency) }))}</dd>` : ""}
      <dt>${esc(t("reminder"))}</dt><dd>${esc(remindersOf(i).length > 1
        ? t("remindersText", { dates: remindDatesFor(i.dueDate, remindersOf(i)).map(fmtDate).join(", ") })
        : t("reminderText", { days: i.leadDays, date: fmtDate(i.remindOn) }))}</dd>
      <dt>${esc(t("cycleLbl"))}</dt><dd>${esc(cycleLabel(i))}</dd>
      <dt>${esc(t(isPlan(i) ? "budget" : "costLbl"))}</dt><dd>${esc(money(i.cost, i.currency))}${h !== null && h !== undefined ? " (" + esc(t("inHome", { amount: money(h, home()) })) + ")" : ""}</dd>
      <dt>${esc(t("autoRenewLbl"))}</dt><dd>${esc(t(i.autoRenew ? "yes" : "no"))}</dd>
      ${i.paidVia ? `<dt>${esc(t("paidVia"))}</dt><dd>${esc(i.paidVia)}</dd>` : ""}
      ${i.notes ? `<dt>${esc(t("notes"))}</dt><dd>${esc(i.notes)}</dd>` : ""}
    </dl>`;
  const isTrialActive = i.isTrial && (i.status || "active") === "active";
  const isActiveItem = (i.status || "active") === "active";
  $("renewBtn").textContent = t(isTrialActive ? "keepPaying" : (isOneOffPlan(i) && isActiveItem) ? "markDone" : (i.status === "done" ? "restore" : "renewed"));
  renderChecklist(i);
  $("archiveBtn").textContent = t(i.status === "archived" ? "restore" : "archive");
  $("cancelItemBtn").textContent = t(i.status === "cancelled" ? "restore" : (isTrialActive ? "cancelTrial" : "cancelItem"));
  $("cancelLinkBtn").classList.toggle("hidden", !i.cancelUrl);
  const ph = Array.isArray(i.priceHistory) ? i.priceHistory.slice().reverse() : [];
  $("priceList").innerHTML = ph.length ? ph.map(p => `<li><span>${esc(p.date ? fmtDate(p.date) : "")}</span><strong dir="ltr">${esc(money(p.fromCost, p.fromCurrency))} → ${esc(money(p.toCost, p.toCurrency))}</strong></li>`).join("")
    : `<li class="muted">${esc(t("noPriceChanges"))}</li>`;
  $("paymentList").innerHTML = `<li class="muted">${esc(t("loading"))}</li>`;
  if (state.paymentsUnsub) state.paymentsUnsub();
  state.paymentsUnsub = watchPayments(state.user.uid, i.id, list => {
    $("paymentList").innerHTML = list.length
      ? list.map(p => `<li><span>${esc(fmtDate(p.date))}${p.note ? " · " + esc(p.note) : ""}</span><strong>${esc(money(p.amount, p.currency))}</strong></li>`).join("")
      : `<li class="muted">${esc(t("noPayments"))}</li>`;
  });
  openDialog($("detailDialog"));
}

$("editBtn").addEventListener("click", () => { const i = state.current; closeDialog($("detailDialog")); setTimeout(() => openItemForm(i), 60); });
$("cancelLinkBtn").addEventListener("click", () => { if (state.current && state.current.cancelUrl) window.open(state.current.cancelUrl, "_blank", "noopener"); });
$("icsBtn").addEventListener("click", () => {
  const i = state.current;
  download((i.name.replace(/[^\p{L}\p{M}\p{N}_\- ]+/gu, "").trim().replace(/\s+/g, "-") || "renewwise") + ".ics", buildIcs([i]), "text/calendar");
  toast(t("exported"));
});
$("gcalBtn").addEventListener("click", () => window.open(googleCalendarUrl(state.current), "_blank", "noopener"));
$("archiveBtn").addEventListener("click", () => {
  const i = state.current, next = i.status === "archived" ? "active" : "archived";
  setStatus(state.user.uid, i.id, next); if (next !== "active") cancelForItem(i.id);
  closeDialog($("detailDialog")); toast(t(next === "archived" ? "archived" : "restored"));
});
$("cancelItemBtn").addEventListener("click", () => {
  const i = state.current, next = i.status === "cancelled" ? "active" : "cancelled";
  setStatus(state.user.uid, i.id, next); if (next !== "active") cancelForItem(i.id);
  closeDialog($("detailDialog")); toast(t(next === "cancelled" ? "markedCancelled" : "restored"));
});
$("deleteBtn").addEventListener("click", () => {
  const i = state.current;
  if (!confirm(t("confirmDelete", { name: i.name }))) return;
  deleteItem(state.user.uid, i.id); cancelForItem(i.id);
  closeDialog($("detailDialog")); toast(t("deleted"));
});

// ---------- checklist ----------
function renderChecklist(i) {
  const list = Array.isArray(i.checklist) ? i.checklist : [];
  $("checkList").innerHTML = list.length ? list.map((s, n) => `
    <li class="${s.done ? "done" : ""}"><input type="checkbox" data-step="${n}" ${s.done ? "checked" : ""} aria-label="${esc(s.text)}">
      <span>${esc(s.text)}</span><button type="button" data-del="${n}" aria-label="${esc(t("del"))}">×</button></li>`).join("")
    : `<li class="muted">${esc(t("noSteps"))}</li>`;
}
function saveChecklist(list) {
  const i = state.current;
  i.checklist = list;
  updateChecklist(state.user.uid, i.id, list);
  renderChecklist(i);
}
$("checkList").addEventListener("change", e => {
  const n = e.target.dataset.step; if (n === undefined) return;
  const list = (state.current.checklist || []).map((s, k) => k === Number(n) ? { ...s, done: e.target.checked } : s);
  saveChecklist(list);
});
$("checkList").addEventListener("click", e => {
  const n = e.target.dataset.del; if (n === undefined) return;
  saveChecklist((state.current.checklist || []).filter((s, k) => k !== Number(n)));
});
$("stepForm").addEventListener("submit", e => {
  e.preventDefault();
  const text = $("stepInput").value.trim(); if (!text) return;
  const list = [...(state.current.checklist || []), { text, done: false }].slice(0, 20);
  $("stepInput").value = "";
  saveChecklist(list);
});

// ---------- renew / keep trial ----------
const renewForm = $("renewForm");
$("renewBtn").addEventListener("click", () => {
  const i = state.current;
  if (i.status === "done") { setStatus(state.user.uid, i.id, "active"); closeDialog($("detailDialog")); toast(t("restored")); return; }
  if (isOneOffPlan(i) && (i.status || "active") === "active") {
    setStatus(state.user.uid, i.id, "done"); cancelForItem(i.id);
    closeDialog($("detailDialog")); toast(t("markedDone")); return;
  }
  const keepTrial = i.isTrial && (i.status || "active") === "active";
  state.renewMode = keepTrial ? "trial" : "renew";
  renewForm.reset();
  renewForm.amount.value = i.cost || 0;
  renewForm.currency.value = i.currency;
  renewForm.date.value = keepTrial ? i.dueDate : today();
  const next = nextDueDate(i);
  renewForm.newDue.value = next || addMonths(i.dueDate, 12);
  $("renewTitle").textContent = t(keepTrial ? "keepTitle" : "renewTitle");
  $("renewHint").textContent = next ? t("renewHintCycle", { cycle: lower(cycleLabel(i)) }) : t("renewHintOneoff");
  closeDialog($("detailDialog"));
  setTimeout(() => openDialog($("renewDialog")), 60);
});
renewForm.addEventListener("submit", e => {
  e.preventDefault();
  const i = state.current, newDue = renewForm.newDue.value;
  if (!isValidISO(newDue) || !isValidISO(renewForm.date.value)) { toast(t("checkDates")); return; }
  const opts = state.renewMode === "trial" ? { endTrial: true, leadDays: defaultLeadDays(i.cycle, i.everyN, false) } : null;
  markRenewed(state.user.uid, i, {
    date: renewForm.date.value, amount: renewForm.amount.value,
    currency: (renewForm.currency.value || i.currency).toUpperCase(), note: renewForm.note.value
  }, newDue, opts);
  scheduleForItem({ ...i, dueDate: newDue, remindOn: remindOnFor(newDue, opts ? opts.leadDays : i.leadDays) });
  // Recurring plans: untick the checklist for the next round
  if (isPlan(i) && Array.isArray(i.checklist) && i.checklist.length) updateChecklist(state.user.uid, i.id, i.checklist.map(s => ({ ...s, done: false })));
  closeDialog($("renewDialog"));
  toast(t(opts ? "trialKept" : "renewedToast", { date: fmtDate(newDue) }));
});

// ---------- settings ----------
const sf = $("settingsForm");
function currenciesInUse() {
  return [...new Set(state.items.map(i => i.currency).filter(c => c && c !== home()))].sort();
}
function fillRatesSection() {
  const r = state.rates;
  $("ratesInfo").textContent = r ? t("ratesStatus", { when: new Date(r.time).toLocaleString(locale()), cur: home() }) : t("ratesNone");
  const ov = P().rateOverrides || {};
  const curs = [...new Set([...currenciesInUse(), ...Object.keys(ov)])];
  $("rateOverrides").innerHTML = curs.map(c => {
    const auto = homePerUnit(c, r && r.rates);
    return `<div class="rate-row" dir="ltr"><span>${esc(t("rateRow", { cur: c }))}</span>
      <input type="number" min="0" step="any" inputmode="decimal" data-rate="${esc(c)}" value="${ov[c] ? esc(ov[c]) : ""}"
        placeholder="${auto ? esc(auto.toFixed(2)) : "—"}"><span class="small muted">${esc(home())}</span></div>`;
  }).join("");
}
async function fillPushSection() {
  const uid = state.user.uid;
  $("reminderPlanInfo").textContent = t("remindersInfo");
  let text;
  if (pushKeyMissing()) text = t("pushNoKey");
  else if (!(await pushSupported())) text = t("pushUnsupported");
  else if (Notification.permission === "denied") text = t("pushDenied");
  else text = t(pushEnabledHere(uid) ? "pushOn" : "pushOff");
  $("pushInfo").textContent = text;
  settingNow("setReminders", t(pushEnabledHere(uid) && "Notification" in window && Notification.permission === "granted" ? "on" : "off"));
}
function fillLockSection() {
  const on = lockEnabled(state.user.uid);
  $("lockInfo").textContent = t(on ? "lockOnText" : "lockOffText");
  settingNow("setLock", t(on ? "on" : "off"));
  $("lockSetBtn").textContent = t(on ? "lockChange" : "lockSet");
  $("lockRemoveBtn").classList.toggle("hidden", !on);
}
// The short note beside a section's name, so Settings can be read without opening anything
function settingNow(id, text) { document.querySelector(`[data-now="${id}"]`).textContent = text; }
function showRegionNow() {
  const lang = LANG_LIST.find(l => l[0] === sf.language.value);
  settingNow("setRegion", [lang && lang[1], sf.homeCurrency.value.trim().toUpperCase()].filter(Boolean).join(" · "));
}
sf.homeCurrency.addEventListener("input", showRegionNow);
// The parts of Settings that are not filled by applyI18n, so they follow a change of language too
function fillSettingsText() {
  const plan = { owner: "planOwnerName", premium: "planPremium" }[P().plan] || "planFree";
  $("accountInfo").textContent = state.user.email || "";
  settingNow("setPlans", t(plan));
  showRegionNow();
  fillRatesSection(); fillPushSection(); fillLockSection(); fillPlansSection();
}
$("settingsBtn").addEventListener("click", () => {
  const p = P();
  fillCountries();
  sf.country.value = countryByName(p.country) ? p.country : "Other";
  sf.language.value = p.language || getLang();
  sf.homeCurrency.value = home();
  sf.timeZone.value = tz();
  sf.dateFormat.value = p.dateFormat || "auto";
  $("versionInfo").textContent = "RenewWise " + APP_VERSION + " · " + platformName();
  sf.querySelectorAll("details").forEach(d => { d.open = false; });
  fillSettingsText();
  openDialog($("settingsDialog"));
});
sf.country.addEventListener("change", () => {
  const c = countryByName(sf.country.value);
  if (c && (c.currency !== sf.homeCurrency.value || c.tz !== sf.timeZone.value) &&
      confirm(t("applyCountry", { cur: c.currency, tz: c.tz, country: countryLabel(c.code, c.name) }))) {
    sf.homeCurrency.value = c.currency; sf.timeZone.value = c.tz; showRegionNow();
  }
});
sf.language.addEventListener("change", () => chooseLanguage(sf.language).then(ok => { if (ok) fillSettingsText(); }));
sf.addEventListener("submit", e => {
  e.preventDefault();
  const zone = sf.timeZone.value.trim() || APP_DEFAULTS.timeZone;
  try { new Intl.DateTimeFormat("en-GB", { timeZone: zone }); } catch (err) { $("setRegion").open = true; toast(t("badZone")); return; }
  const cur = sf.homeCurrency.value.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(cur)) { $("setRegion").open = true; toast(t("errCurrency")); return; }
  const overrides = {};
  $("rateOverrides").querySelectorAll("[data-rate]").forEach(inp => { const v = Number(inp.value); if (v > 0) overrides[inp.dataset.rate] = v; });
  const currencyChanged = cur !== home();
  updateProfile(state.user.uid, {
    country: sf.country.value === "Other" ? (P().country && !countryByName(P().country) ? P().country : "Other") : sf.country.value,
    homeCurrency: cur, timeZone: zone, dateFormat: sf.dateFormat.value, language: sf.language.value,
    rateOverrides: currencyChanged ? {} : overrides
  });
  rememberLang(sf.language.value);
  closeDialog($("settingsDialog")); toast(t("settingsSaved"));
});
// ---------- plans + share ----------
function fillPlansSection() {
  const plan = P().plan || "free";
  $("planCurrent").textContent = t(plan === "owner" ? "planOwner" : plan === "premium" ? "planIsPremium" : "planIsFree");
  $("freeList").innerHTML = tList("freeFeatures").map(f => `<li>${esc(f)}</li>`).join("");
  $("premiumList").innerHTML = tList("premiumFeatures").map(f => `<li>${esc(f)}</li>`).join("");
}
function shareUrl() {
  // The app's own address, e.g. https://renewwise.nduapps.com/
  return location.origin + location.pathname.replace(/index\.html$/, "");
}
$("shareBtn").addEventListener("click", async () => {
  const url = shareUrl(), text = t("shareText");
  if (navigator.share) {
    try { await navigator.share({ title: "RenewWise", text, url }); return; }
    catch (err) { if (err && err.name === "AbortError") return; }
  }
  try { await navigator.clipboard.writeText(text + " " + url); toast(t("linkCopied"), 4000); }
  catch (err) { toast(t("shareFailed", { url }), 8000); }
});

$("refreshRatesBtn").addEventListener("click", () => refreshRates(true));
// ---------- banner: push is off on this phone ----------
const BANNER_KEY = "rw-push-banner-later";
async function updatePushBanner() {
  const show = state.user && !pushKeyMissing() && (await pushSupported()) &&
    Notification.permission !== "denied" && !pushEnabledHere(state.user.uid) &&
    (() => { try { return Date.now() > Number(localStorage.getItem(BANNER_KEY) || 0); } catch (e) { return true; } })();
  $("pushBanner").classList.toggle("hidden", !show);
}
$("pushBannerOn").addEventListener("click", async () => {
  const r = await enablePush(state.user.uid);
  if (r === "ok") toast(t("pushEnabled"));
  else if (r === "denied") toast(t("pushDenied"), 6000);
  else if (r === "unsupported") toast(t("pushUnsupported"), 6000);
  else toast(r, 6000);
  updatePushBanner();
});
$("pushBannerLater").addEventListener("click", () => {
  try { localStorage.setItem(BANNER_KEY, String(Date.now() + 7 * 24 * 60 * 60 * 1000)); } catch (e) {}
  $("pushBanner").classList.add("hidden");
});

$("pushBtn").addEventListener("click", async () => {
  const r = await enablePush(state.user.uid);
  if (r === "ok") toast(t("pushEnabled"));
  else if (r === "unsupported") toast(t("pushUnsupported"), 6000);
  else if (r === "denied") toast(t("pushDenied"), 6000);
  else if (r === "nokey") toast(t("pushNoKey"), 6000);
  else toast(r, 6000);
  fillPushSection(); updatePushBanner();
});
$("pushTestBtn").addEventListener("click", async () => {
  const r = await requestPermission();
  if (r !== "granted") { toast(t("notifyBlocked")); return; }
  try { await testNotification("RenewWise", t("digestTitle", { n: 1 })); } catch (e) { toast(t("notifyUnsupported")); }
});
$("csvBtn").addEventListener("click", () => { download("renewwise-" + today() + ".csv", buildCsv(state.items), "text/csv"); toast(t("exported")); });
$("icsAllBtn").addEventListener("click", () => {
  download("renewwise-" + today() + ".ics", buildIcs(state.items.filter(i => (i.status || "active") === "active")), "text/calendar");
  toast(t("exported"));
});
// ---------- import from a spreadsheet ----------
let importer = null, importItems = [];
function importError(key) {
  $("importError").textContent = key ? t(key) : "";
  $("importError").classList.toggle("hidden", !key);
}
function showImportStep(check) {
  $("importStart").classList.toggle("hidden", check);
  $("importCheck").classList.toggle("hidden", !check);
}
$("importBtn").addEventListener("click", async () => {
  importError(""); showImportStep(false); importItems = [];
  openDialog($("importDialog"));
  try { importer = await import("./importer.js"); } catch (e) { importError("offline"); }
});
$("importChoose").addEventListener("click", () => { if (importer) { $("importFile").value = ""; $("importFile").click(); } });
$("importExample").addEventListener("click", () => {
  if (!importer) return;
  const heads = ["name", "category", "provider", "cost", "currency", "cycle", "due", "notes"].map(k => t(k));
  const next = days => addDays(today(), days);
  const rows = [
    [nm("Passport"), catName("Personal"), "", 100, home(), t("cyOneoff"), next(200), ""],
    [nm("Domain name"), catName("Tech/Domains"), "Cloudflare", 10, "USD", t("cyAnnual"), next(45), ""]
  ];
  download("renewwise-example.csv", importer.exampleCsv([heads, ...rows], locale()), "text/csv");
  toast(t("exported"));
});
$("importFile").addEventListener("change", async () => {
  const file = $("importFile").files[0];
  if (!file) return;
  importError("");
  let r;
  try {
    const own = keys => keys.map(k => t(k));
    const names = (map, more) => Object.fromEntries(Object.entries(map).map(([k, keys]) => [k, own([].concat(keys, more && more[k] || []))]));
    r = importer.understand(await importer.readTable(file), {
      words: names({ name: "name", dueDate: ["due", "dueDate", "newDue"], category: "category", provider: "provider", cost: ["cost", "costLbl"],
        currency: "currency", cycle: ["cycle", "cycleLbl"], reminders: "reminder", autoRenew: ["autoRenewLbl", "autoRenew"], isTrial: "trialLbl",
        status: "status", paidVia: "paidVia", cancelUrl: "cancelUrl", notes: "notes", checklist: "checklist" }),
      cycles: names(CYCLE_KEYS, { oneoff: "cyOneoffPlan", months: "every1Month", years: "every1Year" }),
      categories: names(Object.fromEntries(Object.entries(CATEGORIES).map(([k, v]) => [k, v[1]]))),
      statuses: names({ active: "statusActive", archived: "statusArchived", cancelled: "statusCancelled", done: "statusDone" }),
      yes: t("yes"), home: home(), locale: locale(), existing: state.items, looksLikeCard: looksLikeCardNumber,
      dayFirst: P().dateFormat === "MDY" ? false : P().dateFormat === "DMY" ? true : P().country !== "United States",
      defaultLead: i => defaultLeadDays(i.cycle, i.everyN, i.isTrial)
    });
  } catch (e) { console.warn("Import:", e); return importError("impBad"); }
  if (r.error) return importError(r.error === "many" ? "impMany" : "impHeadings");
  importItems = r.items;
  $("importFound").textContent = t("impFound", { n: r.items.length });
  $("importList").innerHTML = r.items.slice(0, 5).map(i => `<li><span>${esc(i.name)}<br><small class="muted">${esc(cycleLabel(i))} · ${esc(money(i.cost, i.currency))}</small></span><strong>${esc(fmtDate(i.dueDate))}</strong></li>`).join("") +
    (r.items.length > 5 ? `<li class="muted">+ ${r.items.length - 5}</li>` : "");
  $("importInfo").innerHTML = [r.items.length && t("impCheck"), r.duplicates && t("impDup", { n: r.duplicates }),
    r.skipped && t("impSkipped", { n: r.skipped }), r.cards && t("impCard")].filter(Boolean).map(esc).join("<br>");
  $("importAdd").disabled = !r.items.length;
  showImportStep(true);
});
$("importAdd").addEventListener("click", () => {
  const items = importItems; importItems = [];
  if (!items.length || !state.user) return;
  const ids = addItems(state.user.uid, items);
  items.forEach((i, n) => { if (i.status === "active") scheduleForItem({ id: ids[n], ...i, remindOn: remindOnFor(i.dueDate, i.leadDays) }); });
  closeDialog($("importDialog"));
  setTimeout(() => { closeDialog($("settingsDialog")); toast(t("impDone", { n: items.length })); }, 150);
});

$("signOutBtn").addEventListener("click", async () => {
  if (!confirm(t("confirmSignOut"))) return;
  closeDialog($("settingsDialog")); removePin(); await signOutUser();
});
$("deleteAccountBtn").addEventListener("click", async () => {
  if (!navigator.onLine) { toast(t("needOnline")); return; }
  if (prompt(t("deletePrompt")) !== "DELETE") return;
  try {
    toast(t("deleting"), 10000);
    stopWatching();
    await deleteAllUserData(state.user.uid);
    await deleteAuthAccount();
    removePin();
    closeDialog($("settingsDialog"));
    toast(t("deletedAccount"), 5000);
  } catch (err) {
    console.error(err);
    toast(t("deleteFailed", { msg: err.message || err }), 6000);
  }
});

// ---------- app lock ----------
const pinForm = $("pinForm");
function askPin(step) {
  state.pinStep = step;
  $("pinTitle").textContent = t(step === "new" ? "pinNew" : "pinConfirm");
  $("pinInput").value = ""; $("pinError").classList.add("hidden");
  if (!$("pinDialog").open) openDialog($("pinDialog"));
  setTimeout(() => $("pinInput").focus(), 50);
}
$("lockSetBtn").addEventListener("click", () => askPin("new"));
$("lockRemoveBtn").addEventListener("click", () => { removePin(); fillLockSection(); toast(t("lockRemoved")); });
pinForm.addEventListener("submit", async e => {
  e.preventDefault();
  const v = plainDigits($("pinInput").value).trim();
  const err = m => { $("pinError").textContent = m; $("pinError").classList.remove("hidden"); };
  if (!validPin(v)) return err(t("pinInvalid"));
  if (state.pinStep === "new") { state.pinFirst = v; askPin("confirm"); return; }
  if (v !== state.pinFirst) { state.pinFirst = ""; err(t("pinMismatch")); state.pinStep = "new"; $("pinTitle").textContent = t("pinNew"); $("pinInput").value = ""; return; }
  await setPin(state.user.uid, v);
  state.pinFirst = "";
  closeDialog($("pinDialog")); fillLockSection(); toast(t("lockSaved"));
});
function showLock() {
  if (!state.user || !lockEnabled(state.user.uid)) return;
  state.locked = true;
  $("lockScreen").classList.remove("hidden");
  $("unlockInput").value = ""; $("unlockError").classList.add("hidden");
  setTimeout(() => $("unlockInput").focus(), 50);
}
$("unlockForm").addEventListener("submit", async e => {
  e.preventDefault();
  const r = await checkPin(plainDigits($("unlockInput").value).trim());
  if (r === "ok") { state.locked = false; $("lockScreen").classList.add("hidden"); return; }
  $("unlockError").textContent = r === "wrong" ? t("wrongPin") : t("tooMany", { s: r });
  $("unlockError").classList.remove("hidden");
  $("unlockInput").value = "";
});
$("forgotPin").addEventListener("click", async e => {
  e.preventDefault();
  // Take the list off the screen before the lock goes
  removePin(); clearSnapshot(); stopWatching();
  state.items = []; state.itemsLoaded = false; updateScreens();
  $("lockScreen").classList.add("hidden"); state.locked = false; await signOutUser();
});
watchBackground(showLock);

// ---------- sign in / out ----------
$("signInBtn").disabled = true;
signInReady.then(() => { $("signInBtn").disabled = false; });
$("signInBtn").addEventListener("click", async () => {
  if (configMissing) { toast(t("setupNeeded"), 5000); return; }
  if (!navigator.onLine) { toast(t("firstSignIn")); return; }
  try { await signIn(); } catch (err) {
    if (err && err.code !== "auth/popup-closed-by-user") toast(t("signInFailed", { msg: err.message || err }), 6000);
  }
});
function stopWatching() { state.unsubs.forEach(u => { try { u(); } catch (e) {} }); state.unsubs = []; }
function updateScreens() {
  const on = !!state.user, list = on && state.itemsLoaded, out = state.authKnown && !on;
  $("signedIn").classList.toggle("hidden", !list);
  $("signedOut").classList.toggle("hidden", !out);
  $("boot").classList.toggle("hidden", list || out);
  if (on) $("boot").classList.add("known");
  $("addBtn").classList.toggle("hidden", !on);
  $("settingsBtn").classList.toggle("hidden", !on);
}

// ---------- quick start: show the list from last time while Firebase connects ----------
const SNAP_KEY = "rw-last-list";
let snapTimer = null, pendingTap = null;
function clearSnapshot() { clearTimeout(snapTimer); try { localStorage.removeItem(SNAP_KEY); } catch (e) {} }
function saveSnapshot() {
  clearTimeout(snapTimer);
  snapTimer = setTimeout(() => {
    if (!state.user || !state.profile || !state.itemsLoaded || state.provisional) return;
    try {
      localStorage.setItem(SNAP_KEY, JSON.stringify({
        uid: state.user.uid, email: state.user.email || "", profile: state.profile,
        items: state.items.map(i => ({ ...i, _pending: false }))
      }));
    } catch (e) { clearSnapshot(); } // storage full: the app still works, it just starts without the saved list
  }, 400);
}
function showSnapshot() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(SNAP_KEY) || "null"); } catch (e) {}
  if (state.authKnown || !s || !s.uid || !s.profile || !Array.isArray(s.items)) return;
  state.user = { uid: s.uid, email: s.email };
  state.profile = s.profile; state.items = s.items;
  state.itemsLoaded = true; state.provisional = true;
  state.rates = cachedRates(home());
  showLock(); updateScreens();
  render(); updateSync();
  if (s.profile.language && s.profile.language !== getLang()) applyLanguage(s.profile.language);
}
// Until Firebase confirms the user nothing may be changed, so a tap is remembered and carried out a moment later
document.addEventListener("click", e => {
  if (!state.provisional) return;
  const b = e.target.closest("#addBtn, #settingsBtn, #lists .item, #attentionList li");
  if (!b) return;
  e.preventDefault(); e.stopPropagation();
  pendingTap = { sel: b.id ? "#" + b.id : `#lists [data-id="${CSS.escape(b.dataset.id)}"], #attentionList [data-id="${CSS.escape(b.dataset.id)}"]`, time: Date.now() };
  toast(t("almostReady"));
}, true);
function runPendingTap() {
  const p = pendingTap; pendingTap = null;
  if (!p || Date.now() - p.time > 8000 || state.locked) return;
  const el = document.querySelector(p.sel);
  if (el) el.click();
}

let summaryShown = false, lastHome = null;
watchUser(async user => {
  stopWatching();
  const sameUser = state.provisional && user && user.uid === state.user.uid;
  state.provisional = false; state.authKnown = true;
  state.user = user;
  if (!sameUser) { state.items = []; state.profile = null; state.itemsLoaded = false; lastHome = null; }
  if (!user) { clearSnapshot(); pendingTap = null; updateScreens(); $("lockScreen").classList.add("hidden"); state.locked = false; updateSync(); return; }
  updateScreens();
  if (!sameUser) showLock(); // with the saved list on screen, the lock was already shown
  updateSync();
  runPendingTap();
  updatePushBanner();
  ensureUserDoc(user).catch(err => console.warn("Profile check:", err));
  state.unsubs.push(watchProfile(user.uid, p => {
    state.profile = p;
    if (p && p.language) { if (p.language !== getLang()) applyLanguage(p.language); if (!sf.closest("dialog").open) rememberLang(p.language); }
    if (home() !== lastHome) { lastHome = home(); state.rates = cachedRates(home()); refreshRates(false); }
    render(); saveSnapshot();
  }));
  state.unsubs.push(watchItems(user.uid, ({ items, pending }) => {
    state.items = items; state.pending = pending;
    if (!state.itemsLoaded) { state.itemsLoaded = true; updateScreens(); }
    render(); updateSync(); saveSnapshot();
    if (!summaryShown && items.length) {
      summaryShown = true;
      const td = today();
      showDueSummary(items.filter(i => (i.status || "active") === "active" && i.remindOn <= td));
    }
  }));
});

// ---------- start ----------
const startLang = detectLang();
if (!hasLang(startLang)) showLanguage("en"); // its file is still on the way
applyLanguage(startLang);
showSnapshot();
if (configMissing) toast(t("setupNeeded"), 6000);
// ---------- updates: show a Reload bar when a new version has downloaded ----------
let swReg = null, waitingWorker = null, reloading = false;
function showUpdateBar(worker) {
  waitingWorker = worker;
  $("updateBar").classList.remove("hidden");
}
function watchForUpdates(reg) {
  swReg = reg;
  if (reg.waiting && navigator.serviceWorker.controller) showUpdateBar(reg.waiting);
  reg.addEventListener("updatefound", () => {
    const nw = reg.installing;
    if (!nw) return;
    nw.addEventListener("statechange", () => {
      if (nw.state === "installed" && navigator.serviceWorker.controller) showUpdateBar(nw);
    });
  });
  // Look for a new version when the app opens, when it comes back to the screen, and every hour
  const check = () => { if (navigator.onLine) reg.update().catch(() => {}); };
  check();
  document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
  setInterval(check, 60 * 60 * 1000);
}
if (canUseServiceWorker()) {
  let controlled = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!controlled) { controlled = true; return; } // very first visit: these are already the newest files
    if (reloading) return;
    reloading = true;
    location.reload();
  });
  navigator.serviceWorker.register("sw.js").then(watchForUpdates).catch(err => console.warn("Service worker:", err));
}
$("reloadBtn").addEventListener("click", () => {
  $("updateBar").classList.add("hidden");
  toast(t("loading"), 15000);
  if (waitingWorker && navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage({ type: "MAKE_WAY" });
  if (waitingWorker) waitingWorker.postMessage({ type: "SKIP_WAITING" });
  else location.reload();
});
$("checkUpdateBtn").addEventListener("click", async () => {
  if (!swReg) { location.reload(); return; }
  if (!navigator.onLine) { toast(t("offline")); return; }
  toast(t("checkingUpdates"));
  try { await swReg.update(); } catch (e) {}
  setTimeout(() => {
    if (swReg.waiting || swReg.installing) { closeDialog($("settingsDialog")); if (swReg.waiting) showUpdateBar(swReg.waiting); }
    else toast(t("upToDate", { v: APP_VERSION }));
  }, 2500);
});
