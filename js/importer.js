// importer.js - reads items from a spreadsheet (Excel .xlsx or CSV). Loaded only when Import is opened.
// Nothing leaves the phone: the file is read here, shown for checking, and saved like any other item.
import { formatISO, isValidISO, plainDigits as digits, parseReminders } from "./dates.js";
import { COUNTRIES } from "./countries.js";

export const MAX_ROWS = 300;
const MAX_BYTES = 5 * 1024 * 1024;

// ---------- reading the file ----------
// Returns { rows, day0 }: rows of cells (text, or numbers from Excel) and the day Excel counts dates from
export async function readTable(file) {
  if (file.size > MAX_BYTES) throw new Error("too big");
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes[0] === 0x50 && bytes[1] === 0x4B) return readXlsx(bytes);
  if (bytes[0] === 0xD0 && bytes[1] === 0xCF) throw new Error("old .xls file");
  return { rows: readCsv(decodeText(bytes)), day0: 0 };
}

function decodeText(bytes) {
  if (bytes[0] === 0xFF && bytes[1] === 0xFE) return new TextDecoder("utf-16le").decode(bytes);
  if (bytes[0] === 0xFE && bytes[1] === 0xFF) return new TextDecoder("utf-16be").decode(bytes);
  try { return new TextDecoder("utf-8", { fatal: true }).decode(bytes); }
  catch (e) { return new TextDecoder("windows-1252").decode(bytes); } // older Excel files
}

export function readCsv(text) {
  text = text.replace(/^\uFEFF/, "");
  const sepLine = /^sep=(.)\r?\n/i.exec(text);
  if (sepLine) text = text.slice(sepLine[0].length);
  // The separator is whichever appears most in the first lines, outside quotation marks
  const head = text.split(/\r?\n/).slice(0, 5).join("\n").replace(/"[^"]*"/g, "");
  const sep = sepLine ? sepLine[1] : [",", ";", "\t"].sort((a, b) => head.split(b).length - head.split(a).length)[0];
  const rows = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') { cell += '"'; i++; }
      else quoted = false;
    } else if (c === '"' && !cell.trim()) { quoted = true; cell = ""; }
    else if (c === sep) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

// An .xlsx file is a zip of XML files. This reads the first sheet only.
async function readXlsx(bytes) {
  const view = new DataView(bytes.buffer), names = new Map();
  let end = bytes.length - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054B50) end--;
  if (end < 0) throw new Error("not a zip file");
  let at = view.getUint32(end + 16, true);
  for (let n = view.getUint16(end + 10, true); n > 0; n--) {
    const nameLen = view.getUint16(at + 28, true);
    names.set(new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + nameLen)), {
      method: view.getUint16(at + 10, true), size: view.getUint32(at + 20, true), start: view.getUint32(at + 42, true)
    });
    at += 46 + nameLen + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
  }
  const xml = async name => {
    const f = names.get(name);
    if (!f) return null;
    const from = f.start + 30 + view.getUint16(f.start + 26, true) + view.getUint16(f.start + 28, true);
    const data = bytes.subarray(from, from + f.size);
    const text = f.method === 0 ? new TextDecoder().decode(data)
      : await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
    return new DOMParser().parseFromString(text, "application/xml");
  };
  const tags = (node, name) => [...node.getElementsByTagNameNS("*", name)];
  const textOf = node => tags(node, "t").filter(t => t.parentNode.localName !== "rPh").map(t => t.textContent).join("");

  const book = await xml("xl/workbook.xml"), rels = await xml("xl/_rels/workbook.xml.rels");
  const first = tags(book, "sheet").find(s => !/hidden/i.test(s.getAttribute("state") || "")) || tags(book, "sheet")[0];
  const id = [...first.attributes].find(a => a.localName === "id" && a.name !== "id").value;
  const target = tags(rels, "Relationship").find(r => r.getAttribute("Id") === id).getAttribute("Target");
  const sheet = await xml(target.startsWith("/") ? target.slice(1) : "xl/" + target);
  const strings = await xml("xl/sharedStrings.xml");
  const shared = strings ? tags(strings, "si").map(textOf) : [];
  const props = tags(book, "workbookPr")[0];
  const from1904 = props && /^(1|true)$/.test(props.getAttribute("date1904") || "");

  const rows = tags(sheet, "row").map(r => {
    const cells = [];
    tags(r, "c").forEach(c => {
      const ref = /^[A-Z]+/.exec(c.getAttribute("r") || "");
      const col = ref ? [...ref[0]].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1 : cells.length;
      const type = c.getAttribute("t"), v = tags(c, "v")[0];
      if (type === "inlineStr") cells[col] = textOf(c);
      else if (!v) cells[col] = "";
      else if (type === "s") cells[col] = shared[Number(v.textContent)] || "";
      else if (type === "b") cells[col] = v.textContent === "1" ? "yes" : "no";
      else if (!type || type === "n") cells[col] = Number(v.textContent);
      else cells[col] = v.textContent;
    });
    return Array.from(cells, x => x ?? "");
  });
  return { rows, day0: from1904 ? 1462 : 0 };
}

// ---------- understanding the columns ----------
const norm = s => String(s ?? "").toLowerCase().normalize("NFKC").replace(/[^\p{L}\p{M}\p{N}]+/gu, "");

// Headings understood in every language, most exact first. The words of the current language are added to these.
const HEADINGS = {
  name: ["name", "item", "itemname", "title", "service", "subscription", "document", "licence", "license", "description"],
  dueDate: ["duedate", "nextdue", "due", "nextdueexpirydate", "expirydate", "expirationdate", "expiry", "expires", "expireson", "expiration",
    "renewaldate", "nextrenewal", "nextpayment", "nextbilling", "nextbillingdate", "nextpaymentdate", "renewson", "validuntil", "enddate", "date"],
  category: ["category", "type", "group"],
  provider: ["provider", "company", "vendor", "supplier", "issuer"],
  cost: ["cost", "price", "amount", "fee"],
  currency: ["currency"],
  cycle: ["cycle", "billingcycle", "frequency", "billing", "period", "billingperiod", "interval", "repeat"],
  everyN: ["everyn"],
  reminders: ["reminders", "remindme", "reminder", "reminderdays"],
  leadDays: ["leaddays"],
  autoRenew: ["autorenew", "renewsautomatically", "autorenewal"],
  isTrial: ["istrial", "freetrial", "trial"],
  status: ["status"],
  paidVia: ["paidvia", "paymentmethod", "paidwith", "method"],
  cancelUrl: ["cancelurl", "cancelmanagelink", "link", "url", "website"],
  notes: ["notes", "note", "comments", "comment"],
  checklist: ["checklist"]
};

// own: { field: [words in the current language] }
function findColumns(row, own) {
  const heads = Array.from(row, norm), cols = {}, taken = new Set();
  Object.keys(HEADINGS).forEach(field => {
    const words = [...(own[field] || []).map(norm), ...HEADINGS[field]];
    for (const w of words) {
      const i = heads.findIndex((h, k) => h && h === w && !taken.has(k));
      if (i >= 0) { cols[field] = i; taken.add(i); return; }
    }
  });
  if (cols.dueDate === undefined) {
    const i = heads.findIndex((h, k) => !taken.has(k) && /expir|due|renewal|validto/.test(h));
    if (i >= 0) cols.dueDate = i;
  }
  return cols;
}

// ---------- understanding the cells ----------
const plainDigits = v => digits(v).replace(/[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, ""); // and no hidden direction marks
const CODES = new Set(COUNTRIES.map(c => c.currency));
function monthNames(locale) {
  const map = {};
  ["en-GB", locale].forEach(l => ["long", "short"].forEach(month => {
    const f = new Intl.DateTimeFormat(l, { day: "numeric", month, timeZone: "UTC" });
    for (let m = 0; m < 12; m++) {
      const part = f.formatToParts(new Date(Date.UTC(2026, m, 5))).find(p => p.type === "month");
      if (part && !/^\d+$/.test(part.value)) map[norm(part.value)] = m + 1;
    }
  }));
  map.sept = 9;
  return map;
}
const fullYear = y => y < 100 ? 2000 + y : y;
const iso = (y, m, d) => { const s = formatISO(y, m, d); return isValidISO(s) ? s : ""; };
const SLASHED = /^(\d{1,2})[\/.\-\s]+(\d{1,2})[\/.\-\s]+(\d{4}|\d{2})\.?(?:[\sT,]+\d{1,2}:.*)?$/;

// Works out from the whole column whether 03/04/2027 means day first or month first
function dayFirst(values, usual) {
  let day = false, month = false;
  values.forEach(v => {
    const m = SLASHED.exec(plainDigits(v).trim());
    if (m) { if (Number(m[1]) > 12) day = true; if (Number(m[2]) > 12) month = true; }
  });
  return day === month ? usual : day;
}

function readDate(v, day0, dmy, months) {
  if (typeof v === "number" || /^\d{5}(\.\d+)?$/.test(String(v).trim())) { // Excel counts days from 30 Dec 1899
    const n = Math.floor(Number(v));
    if (n < 20000 || n > 80000) return "";
    const d = new Date(Date.UTC(1899, 11, 30 + n + day0));
    return iso(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
  }
  const s = plainDigits(v).trim();
  let m = /^(\d{4})\s*[\/.\-年]\s*(\d{1,2})\s*[\/.\-月]\s*(\d{1,2})/.exec(s);
  if (m) return iso(+m[1], +m[2], +m[3]);
  m = SLASHED.exec(s);
  if (m) return dmy ? iso(fullYear(+m[3]), +m[2], +m[1]) : iso(fullYear(+m[3]), +m[1], +m[2]);
  // 20 Dec 2026, Dec 20, 2026, 20 de dez. de 2026
  const nums = s.match(/\d+/g) || [];
  const month = (s.match(/[\p{L}\p{M}]+\.?/gu) || []).map(w => months[norm(w)]).find(Boolean);
  if (!month || nums.length < 2) return "";
  const year = nums.find(x => x.length === 4) || nums[1], day = nums.find(x => x !== year);
  return day && day.length <= 2 ? iso(fullYear(+year), month, +day) : "";
}

const SYMBOLS = { "R$": "BRL", "$": "USD", "£": "GBP", "€": "EUR", "₦": "NGN", "₹": "INR", "¥": "JPY", "₵": "GHS", "₺": "TRY", "₽": "RUB",
  "₱": "PHP", "₩": "KRW", "₪": "ILS", "₫": "VND", "₴": "UAH", "฿": "THB" };
function readCurrency(text, home) {
  const s = String(text ?? ""), code = (s.toUpperCase().match(/[A-Z]+/g) || []).find(c => CODES.has(c));
  if (code) return code;
  const sym = Object.keys(SYMBOLS).find(k => s.includes(k));
  if (!sym) return "";
  try { // "$" means the person's own dollar when they use one
    const own = new Intl.NumberFormat("en", { style: "currency", currency: home, currencyDisplay: "narrowSymbol" }).formatToParts(1)
      .find(p => p.type === "currency").value;
    if (own === sym) return home;
  } catch (e) {}
  return SYMBOLS[sym];
}
export function readAmount(v) {
  if (typeof v === "number") return Math.max(0, Math.round(v * 100) / 100);
  let s = plainDigits(v).replace(/[^\d.,]/g, "").replace(/^[.,]+|[.,]+$/g, "");
  const last = Math.max(s.lastIndexOf("."), s.lastIndexOf(",")), mark = s[last];
  const both = s.includes(".") && s.includes(","), once = s.split(mark).length === 2;
  const decimal = last >= 0 && (both || once) && (both || s.length - last - 1 !== 3);
  s = decimal ? s.slice(0, last).replace(/[.,]/g, "") + "." + s.slice(last + 1) : s.replace(/[.,]/g, "");
  return Number(s) || 0;
}

const CYCLE_WORDS = {
  weekly: ["weekly", "week", "everyweek"], monthly: ["monthly", "month", "everymonth", "permonth", "mo"],
  quarterly: ["quarterly", "quarter", "everyquarter"], annual: ["annual", "annually", "yearly", "year", "everyyear", "peryear", "yr"],
  oneoff: ["oneoff", "oneoffexpiry", "once", "onetime", "none", "never", "norepeat"], months: ["months"], years: ["years"]
};
function readCycle(v, everyN, own) {
  const w = norm(v), n = Math.max(1, Math.min(50, parseInt(plainDigits(everyN), 10) || 1));
  const found = Object.keys(CYCLE_WORDS).find(k => CYCLE_WORDS[k].includes(w) || (own[k] || []).map(norm).includes(w));
  if (found) return { cycle: found, everyN: found === "months" || found === "years" ? n : 1 };
  const m = /^(?:every)?(\d+)(month|year|mo|yr)s?$/.exec(w);
  if (!m) return { cycle: "annual", everyN: 1 };
  const count = Math.max(1, Math.min(50, +m[1])), years = m[2][0] === "y";
  if (count === 1) return { cycle: years ? "annual" : "monthly", everyN: 1 };
  if (!years && count === 3) return { cycle: "quarterly", everyN: 1 };
  return { cycle: years ? "years" : "months", everyN: count };
}

// ---------- the whole table ----------
// ctx: { words, cycles, categories, statuses, yes, home, locale, dayFirst, existing, looksLikeCard, defaultLead }
// Returns { items, duplicates, skipped, cards } or { error: "headings" | "many" }
export function understand({ rows, day0 }, ctx) {
  let head = -1, cols = {};
  for (let i = 0; i < Math.min(rows.length, 10) && head < 0; i++) {
    const c = findColumns(rows[i], ctx.words);
    if (c.name !== undefined && c.dueDate !== undefined) { head = i; cols = c; }
  }
  if (head < 0) return { error: "headings" };
  const lines = rows.slice(head + 1).filter(r => r.some(c => String(c ?? "").trim()));
  if (lines.length > MAX_ROWS) return { error: "many" };

  const cell = (r, f) => cols[f] === undefined ? "" : (r[cols[f]] ?? "");
  const text = (r, f, max) => String(cell(r, f)).trim().slice(0, max);
  const dmy = dayFirst(lines.map(r => cell(r, "dueDate")).filter(v => typeof v === "string"), ctx.dayFirst);
  const months = monthNames(ctx.locale);
  const yes = v => ["yes", "y", "true", "1", norm(ctx.yes)].includes(norm(v));
  const pick = (v, own, other) => Object.keys(own).find(k => norm(k) === norm(v) || own[k].map(norm).includes(norm(v))) || other;
  const key = i => norm(i.name) + "|" + i.dueDate;
  const seen = new Set(ctx.existing.map(key));
  const out = { items: [], duplicates: 0, skipped: 0, cards: false };

  lines.forEach(r => {
    const name = text(r, "name", 80), dueDate = readDate(cell(r, "dueDate"), day0, dmy, months);
    if (!name || !dueDate) { out.skipped++; return; }
    const item = { name, dueDate, ...readCycle(cell(r, "cycle"), cell(r, "everyN"), ctx.cycles) };
    if (seen.has(key(item))) { out.duplicates++; return; }
    seen.add(key(item));
    item.category = pick(cell(r, "category"), ctx.categories, "Other");
    item.provider = text(r, "provider", 80);
    item.cost = readAmount(cell(r, "cost"));
    item.currency = readCurrency(cell(r, "currency"), ctx.home) || readCurrency(cell(r, "cost"), ctx.home) || ctx.home;
    item.autoRenew = yes(cell(r, "autoRenew"));
    item.isTrial = yes(cell(r, "isTrial"));
    item.status = pick(cell(r, "status"), ctx.statuses, "active");
    ["paidVia", "notes"].forEach(f => {
      const v = text(r, f, f === "notes" ? 500 : 60);
      if (v && ctx.looksLikeCard(v)) { out.cards = true; item[f] = ""; } else item[f] = v;
    });
    const url = text(r, "cancelUrl", 300);
    item.cancelUrl = /^https:\/\/\S+$/i.test(url) ? url : "";
    item.reminders = parseReminders(cell(r, "reminders")) || parseReminders(cell(r, "leadDays")) || [ctx.defaultLead(item)];
    item.leadDays = item.reminders[0];
    const steps = String(cell(r, "checklist")).split(" | ").map(s => /^\[( |x)\] (.+)$/i.exec(s.trim())).filter(Boolean)
      .map(m => ({ text: m[2].slice(0, 100), done: m[1] !== " " })).slice(0, 20);
    if (steps.length) item.checklist = steps;
    out.items.push(item);
  });
  return out;
}

// ---------- example file ----------
// Excel expects ";" between columns in countries that write 1,5 instead of 1.5
export function exampleCsv(rows, locale) {
  const sep = new Intl.NumberFormat(locale).format(1.5).includes(",") ? ";" : ",";
  return "\uFEFF" + rows.map(r => r.map(v => /["\n,;]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : v).join(sep)).join("\r\n") + "\r\n";
}
