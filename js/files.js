// files.js - calendar (.ics), Google Calendar links and spreadsheet (CSV) export.
import { addDays } from "./dates.js";

function compact(iso) { return iso.replace(/-/g, ""); }

function rrule(item) {
  const n = Math.max(1, parseInt(item.everyN, 10) || 1);
  if (item.isTrial) return "";
  switch (item.cycle) {
    case "weekly": return "FREQ=WEEKLY";
    case "monthly": return "FREQ=MONTHLY";
    case "quarterly": return "FREQ=MONTHLY;INTERVAL=3";
    case "annual": return "FREQ=YEARLY";
    case "months": return "FREQ=MONTHLY;INTERVAL=" + n;
    case "years": return "FREQ=YEARLY;INTERVAL=" + n;
    default: return "";
  }
}

function icsText(s) {
  return String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

// Folds long lines to 75 characters as the calendar standard requires
function fold(line) {
  const out = [];
  while (line.length > 74) { out.push(line.slice(0, 74)); line = " " + line.slice(74); }
  out.push(line);
  return out.join("\r\n");
}

function vevent(item, stamp) {
  const lines = [
    "BEGIN:VEVENT",
    "UID:" + item.id + "@renewwise.nduapps",
    "DTSTAMP:" + stamp,
    "DTSTART;VALUE=DATE:" + compact(item.dueDate),
    "DTEND;VALUE=DATE:" + compact(addDays(item.dueDate, 1)),
    "SUMMARY:" + icsText((item.isTrial ? "Trial ends: " : item.category === "Plans" ? "" : "Renew: ") + item.name),
    "DESCRIPTION:" + icsText([item.provider, item.cost ? item.currency + " " + item.cost : "", item.cancelUrl, item.notes].filter(Boolean).join("\n"))
  ];
  const r = rrule(item);
  if (r) lines.push("RRULE:" + r);
  const leads = Array.isArray(item.reminders) && item.reminders.length ? item.reminders : [Math.max(0, parseInt(item.leadDays, 10) || 0)];
  leads.forEach(lead => lines.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + icsText(item.name), "TRIGGER:-P" + lead + "DT0H", "END:VALARM"));
  lines.push("END:VEVENT");
  return lines.map(fold).join("\r\n");
}

export function buildIcs(items) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ndu Apps//RenewWise//EN", "CALSCALE:GREGORIAN",
    ...items.map(i => vevent(i, stamp)), "END:VCALENDAR"].join("\r\n") + "\r\n";
}

export function googleCalendarUrl(item) {
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: (item.isTrial ? "Trial ends: " : item.category === "Plans" ? "" : "Renew: ") + item.name,
    dates: compact(item.dueDate) + "/" + compact(addDays(item.dueDate, 1)),
    details: [item.provider, item.cost ? item.currency + " " + item.cost : "", item.cancelUrl].filter(Boolean).join("\n")
  });
  const r = rrule(item);
  if (r) p.set("recur", "RRULE:" + r);
  return "https://calendar.google.com/calendar/render?" + p.toString();
}

function csvCell(v) {
  const s = v === undefined || v === null ? "" : String(v);
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

export function buildCsv(items) {
  const cols = ["name", "category", "provider", "cost", "currency", "cycle", "everyN", "dueDate", "leadDays", "remindOn",
    "autoRenew", "isTrial", "status", "paidVia", "cancelUrl", "notes"];
  cols.push("reminders", "checklist");
  const rows = items.map(i => cols.map(c => c === "reminders" ? csvCell((i.reminders || [i.leadDays]).join(" ")) :
    c === "checklist" ? csvCell((i.checklist || []).map(s => (s.done ? "[x] " : "[ ] ") + s.text).join(" | ")) : csvCell(i[c])).join(","));
  return "\uFEFF" + cols.join(",") + "\r\n" + rows.join("\r\n") + "\r\n"; // BOM so Excel reads ₦, é etc.
}

export function download(filename, text, mime) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
