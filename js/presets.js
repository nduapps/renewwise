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

// Templates, grouped by type. All are worldwide; examples in brackets help people recognise them.
// labelKey is translated in i18n.js. Prices are left for the user because they vary.
const V = "Vehicle", P_ = "Personal", PR = "Professional", T = "Tech/Domains", S = "Software", U = "Utilities", D = "Dues/Society", PL = "Plans";

export const TEMPLATE_GROUPS = [
  { key: "vehicle", labelKey: "tgVehicle", items: [
    { name: "Vehicle licence / registration", category: V, cycle: "annual", reminders: [30, 7] },
    { name: "Roadworthiness / inspection (e.g. MOT)", category: V, cycle: "annual", reminders: [30, 7] },
    { name: "Vehicle insurance", category: V, cycle: "annual", reminders: [30, 7] },
    { name: "Vehicle tax", category: V, cycle: "annual", reminders: [30, 7] },
    { name: "Commercial vehicle permit", category: V, cycle: "annual", reminders: [30, 7] },
    { name: "Car service / maintenance", category: V, cycle: "months", everyN: 6, reminders: [14] },
    { name: "Parking or toll pass", category: V, cycle: "monthly", reminders: [3] }
  ] },
  { key: "identity", labelKey: "tgIdentity", items: [
    { name: "Passport", category: P_, cycle: "oneoff", reminders: [180, 60] },
    { name: "Visa / residence permit", category: P_, cycle: "oneoff", reminders: [90, 30] },
    { name: "Driving licence", category: V, cycle: "years", everyN: 5, reminders: [60, 14] },
    { name: "National ID card", category: P_, cycle: "oneoff", reminders: [60] }
  ] },
  { key: "professional", labelKey: "tgProfessional", items: [
    { name: "Professional practising licence", category: PR, cycle: "annual", reminders: [60, 30, 7] },
    { name: "Professional association dues", category: D, cycle: "annual", reminders: [30, 7] },
    { name: "Continuing professional development (CPD)", category: PR, cycle: "annual", reminders: [90, 30] },
    { name: "Certification renewal", category: PR, cycle: "years", everyN: 3, reminders: [90, 30] },
    { name: "Business registration / annual return", category: PR, cycle: "annual", reminders: [30, 7] },
    { name: "School / tuition fees", category: P_, cycle: "months", everyN: 4, reminders: [30, 7] }
  ] },
  { key: "home", labelKey: "tgHome", items: [
    { name: "Rent / lease renewal", category: P_, cycle: "annual", reminders: [60, 30] },
    { name: "Electricity / prepaid meter", category: U, cycle: "monthly", reminders: [3] },
    { name: "Internet / broadband", category: U, cycle: "monthly", reminders: [3] },
    { name: "Mobile data / phone plan", category: U, cycle: "monthly", reminders: [1] },
    { name: "Cable / satellite TV (e.g. DStv, Sky)", category: U, cycle: "monthly", reminders: [1] },
    { name: "Water / waste bill", category: U, cycle: "monthly", reminders: [3] },
    { name: "TV licence", category: U, cycle: "annual", reminders: [30] }
  ] },
  { key: "insurance", labelKey: "tgInsurance", items: [
    { name: "Health insurance", category: P_, cycle: "annual", reminders: [30, 7] },
    { name: "Life insurance", category: P_, cycle: "annual", reminders: [30] },
    { name: "Home / contents insurance", category: P_, cycle: "annual", reminders: [30] },
    { name: "Travel insurance", category: P_, cycle: "oneoff", reminders: [14] },
    { name: "Gadget / phone insurance", category: P_, cycle: "monthly", reminders: [1] }
  ] },
  { key: "video", labelKey: "tgVideo", items: [
    { name: "Netflix", category: P_, cycle: "monthly", reminders: [1], provider: "Netflix", cancelUrl: "https://www.netflix.com/account" },
    { name: "YouTube Premium", category: P_, cycle: "monthly", reminders: [1], provider: "Google", cancelUrl: "https://www.youtube.com/paid_memberships" },
    { name: "Amazon Prime Video", category: P_, cycle: "monthly", reminders: [1], provider: "Amazon" },
    { name: "Disney+", category: P_, cycle: "monthly", reminders: [1], provider: "Disney" },
    { name: "Showmax", category: P_, cycle: "monthly", reminders: [1], provider: "Showmax" },
    { name: "Apple TV+", category: P_, cycle: "monthly", reminders: [1], provider: "Apple" }
  ] },
  { key: "music", labelKey: "tgMusic", items: [
    { name: "Spotify", category: P_, cycle: "monthly", reminders: [1], provider: "Spotify", cancelUrl: "https://www.spotify.com/account/overview/" },
    { name: "Apple Music", category: P_, cycle: "monthly", reminders: [1], provider: "Apple" },
    { name: "YouTube Music", category: P_, cycle: "monthly", reminders: [1], provider: "Google", cancelUrl: "https://www.youtube.com/paid_memberships" },
    { name: "Audible / audiobooks", category: P_, cycle: "monthly", reminders: [1], provider: "Audible" },
    { name: "Boomplay", category: P_, cycle: "monthly", reminders: [1], provider: "Boomplay" }
  ] },
  { key: "software", labelKey: "tgSoftware", items: [
    { name: "Microsoft 365", category: S, cycle: "annual", reminders: [7], provider: "Microsoft", cancelUrl: "https://account.microsoft.com/services" },
    { name: "Google One storage", category: S, cycle: "monthly", reminders: [1], provider: "Google", cancelUrl: "https://one.google.com/settings" },
    { name: "iCloud+", category: S, cycle: "monthly", reminders: [1], provider: "Apple" },
    { name: "Adobe Creative Cloud", category: S, cycle: "monthly", reminders: [3], provider: "Adobe", cancelUrl: "https://account.adobe.com/plans" },
    { name: "Canva Pro", category: S, cycle: "annual", reminders: [7], provider: "Canva" },
    { name: "Zoom", category: S, cycle: "monthly", reminders: [1], provider: "Zoom", cancelUrl: "https://zoom.us/billing" },
    { name: "Antivirus / VPN", category: S, cycle: "annual", reminders: [7] },
    { name: "AI assistant subscription", category: S, cycle: "monthly", reminders: [1] }
  ] },
  { key: "web", labelKey: "tgWeb", items: [
    { name: "Domain name", category: T, cycle: "annual", reminders: [30, 7], currency: "USD" },
    { name: "Web hosting", category: T, cycle: "annual", reminders: [30, 7], currency: "USD" },
    { name: "SSL certificate", category: T, cycle: "annual", reminders: [30], currency: "USD" },
    { name: "Email service (e.g. Google Workspace)", category: T, cycle: "monthly", reminders: [3], currency: "USD" },
    { name: "Developer account (e.g. Google Play, Apple)", category: T, cycle: "annual", reminders: [30], currency: "USD" }
  ] },
  { key: "memberships", labelKey: "tgMemberships", items: [
    { name: "Gym / fitness", category: P_, cycle: "monthly", reminders: [1] },
    { name: "Club / association membership", category: D, cycle: "annual", reminders: [30] },
    { name: "Cooperative / thrift contribution", category: D, cycle: "monthly", reminders: [3] },
    { name: "Church / charity pledge", category: D, cycle: "monthly", reminders: [3] },
    { name: "Shopping membership (e.g. Amazon Prime)", category: P_, cycle: "annual", reminders: [7] },
    { name: "Newspaper / magazine", category: P_, cycle: "monthly", reminders: [1] }
  ] },
  { key: "plans", labelKey: "tgPlans", items: [
    { name: "Planned purchase", category: PL, cycle: "oneoff", reminders: [180, 30, 7],
      checklist: ["Set a budget", "Start saving", "Compare prices and sellers", "Buy"] },
    { name: "Event / celebration", category: PL, cycle: "oneoff", reminders: [90, 30, 7],
      checklist: ["Fix the date and venue", "Make the guest list", "Send invitations", "Confirm food and logistics"] },
    { name: "Trip / travel", category: PL, cycle: "oneoff", reminders: [90, 30, 7],
      checklist: ["Check passport and visa", "Book transport", "Book accommodation", "Pack"] },
    { name: "Exam / application deadline", category: PL, cycle: "oneoff", reminders: [60, 14, 3],
      checklist: ["Gather documents", "Prepare / study", "Submit"] },
    { name: "Project milestone", category: PL, cycle: "oneoff", reminders: [30, 7, 1],
      checklist: ["Agree the scope", "Do the work", "Review", "Deliver"] },
    { name: "Savings target date", category: PL, cycle: "oneoff", reminders: [90, 30, 7],
      checklist: ["Set the target amount", "Set a monthly amount", "Check progress"] },
    { name: "Anniversary / birthday", category: PL, cycle: "annual", reminders: [14, 3],
      checklist: ["Plan a gift or outing"] }
  ] }
];

// All common currency codes for the currency box
export const CURRENCIES = ["NGN", "USD", "GBP", "EUR", "GHS", "KES", "ZAR", "XAF", "XOF", "CAD", "AUD", "INR", "AED", "CNY", "JPY", "EGP", "MAD", "RWF", "UGX", "TZS"];
