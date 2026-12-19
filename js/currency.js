// currency.js - exchange rates for home-currency totals.
// Uses the free, key-less ExchangeRate-API open endpoint (includes NGN), cached for 24 hours on the device.
// Users can also type their own rate per currency (e.g. 1 USD = 1550 NGN), which always wins.

const API = "https://open.er-api.com/v6/latest/";
const DAY = 24 * 60 * 60 * 1000;

function key(base) { return "rw-rates-" + base; }

export function cachedRates(base) {
  try {
    const raw = localStorage.getItem(key(base));
    return raw ? JSON.parse(raw) : null; // { time, rates }
  } catch (e) { return null; }
}

// Fetches fresh rates if the cache is older than a day (or force=true). Returns { time, rates } or null.
export async function loadRates(base, force) {
  const cached = cachedRates(base);
  if (!force && cached && Date.now() - cached.time < DAY) return cached;
  if (!navigator.onLine) return cached;
  try {
    const res = await fetch(API + encodeURIComponent(base), { cache: "no-store" });
    const json = await res.json();
    if (json && json.result === "success" && json.rates) {
      const data = { time: Date.now(), rates: json.rates };
      try { localStorage.setItem(key(base), JSON.stringify(data)); } catch (e) {}
      return data;
    }
  } catch (e) { /* offline or blocked: fall back to cache */ }
  return cached;
}

// Converts an amount in `cur` to the home currency.
// overrides: { USD: 1550 } meaning 1 USD = 1550 home. rates: API rates where rates[X] = X per 1 home.
export function toHome(amount, cur, home, rates, overrides) {
  const n = Number(amount) || 0;
  if (!cur || cur === home) return n;
  const o = overrides && Number(overrides[cur]);
  if (o > 0) return n * o;
  const r = rates && Number(rates[cur]);
  if (r > 0) return n / r;
  return null; // unknown rate
}

// Rate to show in Settings: 1 cur = ? home
export function homePerUnit(cur, rates) {
  const r = rates && Number(rates[cur]);
  return r > 0 ? 1 / r : null;
}
