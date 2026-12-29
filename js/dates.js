// dates.js - all date maths. Dates are stored as "YYYY-MM-DD" strings (no time, no time-zone surprises).

export const CYCLES = {
  weekly:    { label: "Weekly",          leadDays: 0 },
  monthly:   { label: "Monthly",         leadDays: 1 },
  quarterly: { label: "Quarterly",       leadDays: 3 },
  annual:    { label: "Annual",          leadDays: 7 },
  months:    { label: "Every N months",  leadDays: null }, // 1 if N=1, 3 if N<=3, 7 if N<12, 30 otherwise
  years:     { label: "Every N years",   leadDays: 30 },   // 7 if N=1
  oneoff:    { label: "One-off expiry",  leadDays: 30 }
};

export function defaultLeadDays(cycle, everyN, isTrial) {
  if (isTrial) return 2;
  const n = Math.max(1, parseInt(everyN, 10) || 1);
  if (cycle === "months") return n === 1 ? 1 : n <= 3 ? 3 : n < 12 ? 7 : 30;
  if (cycle === "years") return n === 1 ? 7 : 30;
  const c = CYCLES[cycle];
  return c && c.leadDays !== null ? c.leadDays : 7;
}

function pad(n) { return String(n).padStart(2, "0"); }

export function parseDate(s) {
  const [y, m, d] = String(s).split("-").map(Number);
  return { y, m, d };
}

export function formatISO(y, m, d) { return y + "-" + pad(m) + "-" + pad(d); }

export function isValidISO(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s))) return false;
  const { y, m, d } = parseDate(s);
  return m >= 1 && m <= 12 && d >= 1 && d <= daysInMonth(y, m);
}

export function daysInMonth(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }

export function todayISO(timeZone) {
  try {
    // en-CA formats as YYYY-MM-DD
    return new Intl.DateTimeFormat("en-CA", { timeZone: timeZone || undefined, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  } catch (e) {
    const t = new Date();
    return formatISO(t.getFullYear(), t.getMonth() + 1, t.getDate());
  }
}

export function addDays(iso, n) {
  const { y, m, d } = parseDate(iso);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return formatISO(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
}

// Adds months, keeping the original day where possible (anchorDay).
// e.g. anchor 31: 31 Jan -> 28/29 Feb -> 31 Mar
export function addMonths(iso, n, anchorDay) {
  const { y, m, d } = parseDate(iso);
  const anchor = anchorDay || d;
  const total = (y * 12 + (m - 1)) + n;
  const ny = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  return formatISO(ny, nm, Math.min(anchor, daysInMonth(ny, nm)));
}

export function daysBetween(fromISO, toISO) {
  const a = parseDate(fromISO), b = parseDate(toISO);
  return Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86400000);
}

// Next due date after one cycle. Returns null for one-off items (user must enter a new date).
export function nextDueDate(item) {
  const n = Math.max(1, parseInt(item.everyN, 10) || 1);
  const anchor = item.anchorDay || parseDate(item.dueDate).d;
  switch (item.cycle) {
    case "weekly":    return addDays(item.dueDate, 7);
    case "monthly":   return addMonths(item.dueDate, 1, anchor);
    case "quarterly": return addMonths(item.dueDate, 3, anchor);
    case "annual":    return addMonths(item.dueDate, 12, anchor);
    case "months":    return addMonths(item.dueDate, n, anchor);
    case "years":     return addMonths(item.dueDate, 12 * n, anchor);
    default:          return null;
  }
}

// Turns Arabic, Persian, Hindi and full-width digits into 0-9, so numbers can be typed on any keyboard
export function plainDigits(text) {
  return String(text ?? "").replace(/[\u0660-\u0669\u06F0-\u06F9\u0966-\u096F\uFF10-\uFF19]/g, c => {
    const n = c.charCodeAt(0);
    return String(n >= 0xFF10 ? n - 0xFF10 : n >= 0x0966 ? n - 0x0966 : n >= 0x06F0 ? n - 0x06F0 : n - 0x0660);
  });
}

// "30, 7, 1" -> [30, 7, 1] (unique, largest first, 0-730, max 5). Returns null if invalid.
export function parseReminders(text) {
  const parts = plainDigits(text).split(/[,;\s\u060C\u061B\uFF0C\uFF1B\u3001]+/).filter(Boolean);
  if (!parts.length || parts.length > 5) return null;
  const nums = parts.map(p => Number(p));
  if (nums.some(n => !Number.isInteger(n) || n < 0 || n > 730)) return null;
  return [...new Set(nums)].sort((a, b) => b - a);
}

// Dates on which reminders fall, earliest first
export function remindDatesFor(dueDate, reminders) {
  return (reminders || []).map(d => addDays(dueDate, -d)).sort();
}

export function remindOnFor(dueDate, leadDays) {
  return addDays(dueDate, -Math.max(0, parseInt(leadDays, 10) || 0));
}

// How many times an item falls due between today (inclusive) and today+365 days.
export function occurrencesInNextYear(item, today) {
  const end = addDays(today, 365);
  let due = item.dueDate, count = 0, guard = 0;
  // Overdue items: count the overdue payment once, then move forward
  while (due && daysBetween(due, end) >= 0 && guard < 400) {
    if (daysBetween(today, due) >= 0 || count === 0) count++;
    if (item.cycle === "oneoff") break;
    due = nextDueDate({ ...item, dueDate: due });
    guard++;
  }
  return count;
}

export function bucketFor(dueDate, today) {
  const diff = daysBetween(today, dueDate);
  if (diff < 0) return "overdue";
  if (diff <= 7) return "week";
  if (diff <= 30) return "month";
  return "later";
}

// tr: translation function t(key, vars)
export function humanDays(dueDate, today, tr) {
  const diff = daysBetween(today, dueDate);
  const f = tr || ((k, v) => ({ dueToday: "Due today", dueTomorrow: "Due tomorrow", overdue1: "1 day overdue",
    overdueN: (v && v.n) + " days overdue", inDays: "In " + (v && v.n) + " days" })[k]);
  if (diff === 0) return f("dueToday");
  if (diff === 1) return f("dueTomorrow");
  if (diff === -1) return f("overdue1");
  if (diff < 0) return f("overdueN", { n: Math.abs(diff) });
  return f("inDays", { n: diff });
}

// fmt: "auto" | "DMY" | "MDY" | "YMD"
export function displayDate(iso, locale, fmt) {
  if (!isValidISO(iso)) return iso || "";
  const { y, m, d } = parseDate(iso);
  if (fmt === "DMY") return pad(d) + "/" + pad(m) + "/" + y;
  if (fmt === "MDY") return pad(m) + "/" + pad(d) + "/" + y;
  if (fmt === "YMD") return iso;
  try {
    return new Intl.DateTimeFormat(locale || "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
      .format(new Date(Date.UTC(y, m - 1, d)));
  } catch (e) { return iso; }
}
