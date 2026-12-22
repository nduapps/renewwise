// presets.js - countries (with default currency and time zone) and ready-made templates.
// Templates fill in the form; prices are left for the user because they vary.

export const COUNTRIES = [
  { code: "NG", name: "Nigeria", currency: "NGN", tz: "Africa/Lagos" },
  { code: "GH", name: "Ghana", currency: "GHS", tz: "Africa/Accra" },
  { code: "KE", name: "Kenya", currency: "KES", tz: "Africa/Nairobi" },
  { code: "ZA", name: "South Africa", currency: "ZAR", tz: "Africa/Johannesburg" },
  { code: "CM", name: "Cameroon", currency: "XAF", tz: "Africa/Douala" },
  { code: "CI", name: "Côte d'Ivoire", currency: "XOF", tz: "Africa/Abidjan" },
  { code: "SN", name: "Senegal", currency: "XOF", tz: "Africa/Dakar" },
  { code: "GB", name: "United Kingdom", currency: "GBP", tz: "Europe/London" },
  { code: "IE", name: "Ireland", currency: "EUR", tz: "Europe/Dublin" },
  { code: "FR", name: "France", currency: "EUR", tz: "Europe/Paris" },
  { code: "DE", name: "Germany", currency: "EUR", tz: "Europe/Berlin" },
  { code: "US", name: "United States", currency: "USD", tz: "America/New_York" },
  { code: "CA", name: "Canada", currency: "CAD", tz: "America/Toronto" },
  { code: "AE", name: "United Arab Emirates", currency: "AED", tz: "Asia/Dubai" },
  { code: "IN", name: "India", currency: "INR", tz: "Asia/Kolkata" },
  { code: "AU", name: "Australia", currency: "AUD", tz: "Australia/Sydney" }
];

export function countryByName(name) {
  return COUNTRIES.find(c => c.name === name) || null;
}

// Templates every country gets
const GENERIC = [
  { name: "Passport", category: "Personal", cycle: "oneoff", leadDays: 180 },
  { name: "Driving licence", category: "Vehicle", cycle: "years", everyN: 5, leadDays: 30 },
  { name: "Vehicle insurance", category: "Vehicle", cycle: "annual", leadDays: 30 },
  { name: "Home / rent renewal", category: "Personal", cycle: "annual", leadDays: 60 },
  { name: "Health insurance", category: "Personal", cycle: "annual", leadDays: 30 },
  { name: "Gym membership", category: "Personal", cycle: "monthly", leadDays: 1 },
  { name: "Internet / data plan", category: "Utilities", cycle: "monthly", leadDays: 1 },
  { name: "Professional practising licence", category: "Professional", cycle: "annual", leadDays: 60 },
  { name: "Professional association dues", category: "Dues/Society", cycle: "annual", leadDays: 30 }
];

// Extra templates by country code
const BY_COUNTRY = {
  NG: [
    { name: "Vehicle licence", category: "Vehicle", cycle: "annual", leadDays: 30 },
    { name: "Roadworthiness certificate", category: "Vehicle", cycle: "annual", leadDays: 30 },
    { name: "Third-party insurance", category: "Vehicle", cycle: "annual", leadDays: 30 },
    { name: "Hackney permit", category: "Vehicle", cycle: "annual", leadDays: 30 },
    { name: "DStv / GOtv", category: "Utilities", cycle: "monthly", leadDays: 1, provider: "MultiChoice" },
    { name: "Electricity (prepaid)", category: "Utilities", cycle: "monthly", leadDays: 3 }
  ],
  GB: [
    { name: "MOT", category: "Vehicle", cycle: "annual", leadDays: 30 },
    { name: "Vehicle tax", category: "Vehicle", cycle: "annual", leadDays: 30 },
    { name: "TV Licence", category: "Utilities", cycle: "annual", leadDays: 30 },
    { name: "Driving licence photocard", category: "Vehicle", cycle: "years", everyN: 10, leadDays: 60 }
  ],
  IE: [
    { name: "NCT", category: "Vehicle", cycle: "years", everyN: 2, leadDays: 30 },
    { name: "Motor tax", category: "Vehicle", cycle: "annual", leadDays: 30 }
  ],
  US: [
    { name: "Vehicle registration", category: "Vehicle", cycle: "annual", leadDays: 30 },
    { name: "Car insurance (6 months)", category: "Vehicle", cycle: "months", everyN: 6, leadDays: 14 },
    { name: "Driver's license", category: "Vehicle", cycle: "years", everyN: 8, leadDays: 60 }
  ],
  CA: [
    { name: "Vehicle registration sticker", category: "Vehicle", cycle: "annual", leadDays: 30 }
  ],
  ZA: [
    { name: "Vehicle licence disc", category: "Vehicle", cycle: "annual", leadDays: 30 },
    { name: "TV licence", category: "Utilities", cycle: "annual", leadDays: 30 }
  ],
  KE: [
    { name: "Vehicle inspection", category: "Vehicle", cycle: "annual", leadDays: 30 }
  ],
  GH: [
    { name: "Roadworthy certificate", category: "Vehicle", cycle: "annual", leadDays: 30 }
  ]
};

// Popular services worldwide
export const SERVICES = [
  { name: "Netflix", category: "Personal", cycle: "monthly", leadDays: 1, provider: "Netflix", cancelUrl: "https://www.netflix.com/account" },
  { name: "Spotify", category: "Personal", cycle: "monthly", leadDays: 1, provider: "Spotify", cancelUrl: "https://www.spotify.com/account/overview/" },
  { name: "YouTube Premium", category: "Personal", cycle: "monthly", leadDays: 1, provider: "Google", cancelUrl: "https://www.youtube.com/paid_memberships" },
  { name: "Google One storage", category: "Software", cycle: "monthly", leadDays: 1, provider: "Google", cancelUrl: "https://one.google.com/settings" },
  { name: "iCloud+", category: "Software", cycle: "monthly", leadDays: 1, provider: "Apple" },
  { name: "Microsoft 365", category: "Software", cycle: "annual", leadDays: 7, provider: "Microsoft", cancelUrl: "https://account.microsoft.com/services" },
  { name: "Adobe Creative Cloud", category: "Software", cycle: "monthly", leadDays: 3, provider: "Adobe", cancelUrl: "https://account.adobe.com/plans" },
  { name: "Canva Pro", category: "Software", cycle: "annual", leadDays: 7, provider: "Canva" },
  { name: "Zoom", category: "Software", cycle: "monthly", leadDays: 1, provider: "Zoom", cancelUrl: "https://zoom.us/billing" },
  { name: "Amazon Prime", category: "Personal", cycle: "annual", leadDays: 7, provider: "Amazon" },
  { name: "Domain name", category: "Tech/Domains", cycle: "annual", leadDays: 30, provider: "Cloudflare", currency: "USD", cancelUrl: "https://dash.cloudflare.com/" },
  { name: "Web hosting", category: "Tech/Domains", cycle: "annual", leadDays: 30, currency: "USD" },
  { name: "SSL certificate", category: "Tech/Domains", cycle: "annual", leadDays: 30, currency: "USD" }
];

// Plans and goals: one-off target dates with several reminders and a starter checklist
export const PLANS = [
  { name: "Planned purchase", category: "Plans", cycle: "oneoff", reminders: [180, 30, 7],
    checklist: ["Set a budget", "Start saving", "Compare prices and sellers", "Buy"] },
  { name: "Event / celebration", category: "Plans", cycle: "oneoff", reminders: [90, 30, 7],
    checklist: ["Fix the date and venue", "Make the guest list", "Send invitations", "Confirm food and logistics"] },
  { name: "Trip / travel", category: "Plans", cycle: "oneoff", reminders: [90, 30, 7],
    checklist: ["Check passport and visa", "Book transport", "Book accommodation", "Pack"] },
  { name: "Exam / application deadline", category: "Plans", cycle: "oneoff", reminders: [60, 14, 3],
    checklist: ["Gather documents", "Prepare / study", "Submit"] },
  { name: "Project milestone", category: "Plans", cycle: "oneoff", reminders: [30, 7, 1],
    checklist: ["Agree the scope", "Do the work", "Review", "Deliver"] },
  { name: "Savings target date", category: "Plans", cycle: "oneoff", reminders: [90, 30, 7],
    checklist: ["Set the target amount", "Set a monthly amount", "Check progress"] },
  { name: "Anniversary / birthday", category: "Plans", cycle: "annual", reminders: [14, 3],
    checklist: ["Plan a gift or outing"] }
];

export function templatesFor(countryName) {
  const c = countryByName(countryName);
  const local = c && BY_COUNTRY[c.code] ? BY_COUNTRY[c.code] : [];
  return { local: [...local, ...GENERIC], services: SERVICES, plans: PLANS };
}

// All common currency codes for the currency box
export const CURRENCIES = ["NGN", "USD", "GBP", "EUR", "GHS", "KES", "ZAR", "XAF", "XOF", "CAD", "AUD", "INR", "AED", "CNY", "JPY", "EGP", "MAD", "RWF", "UGX", "TZS"];
