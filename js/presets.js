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

// Templates in 3 levels: Template type > Template (subheading) > Service / item.
// A template sets the defaults (category, cycle, reminders); an item fills the name and may override them.
// Names: { en, fr }. Items may be a plain string (name only) or an object with overrides.
// Translations of names, items and checklist steps are in the "presets" part of each language (js/i18n.js for French, js/lang/ for the rest).
const V = "Vehicle", PE = "Personal", PR = "Professional", T = "Tech/Domains", S = "Software", U = "Utilities", D = "Dues/Society", PL = "Plans", O = "Other";
const n = (en, fr) => ({ en, fr: fr || en });

export const TEMPLATE_GROUPS = [
  { key: "entertainment", name: n("Entertainment, Media and Gaming", "Divertissement, médias et jeux"), templates: [
    { name: n("Video streaming", "Streaming vidéo"), category: PE, cycle: "monthly", reminders: [1], items: [
      { name: "Netflix", provider: "Netflix", cancelUrl: "https://www.netflix.com/account" }, "Amazon Prime Video", "Disney+", "Showmax",
      { name: "YouTube Premium", provider: "Google", cancelUrl: "https://www.youtube.com/paid_memberships" }, "Apple TV+"] },
    { name: n("Pay TV", "Télévision payante"), category: U, cycle: "monthly", reminders: [1], items: ["DStv", "GOtv", "StarTimes", "Sky"] },
    { name: n("Music and audio", "Musique et audio"), category: PE, cycle: "monthly", reminders: [1], items: [
      { name: "Spotify", provider: "Spotify", cancelUrl: "https://www.spotify.com/account/overview/" }, "Apple Music", "Boomplay", "Audiomack", "Audible"] },
    { name: n("News and reading", "Presse et lecture"), category: PE, cycle: "monthly", reminders: [1], items: ["Newspaper", "Magazine", "Kindle Unlimited", "Medium", "Substack"] },
    { name: n("Gaming", "Jeux vidéo"), category: PE, cycle: "monthly", reminders: [1], items: ["PlayStation Plus", "Xbox Game Pass", "Nintendo Switch Online"] },
    { name: n("Creator support and dating", "Soutien aux créateurs et rencontres"), category: PE, cycle: "monthly", reminders: [1], items: ["Patreon", "Tinder", "Bumble"] }
  ] },
  { key: "software", name: n("Software, Cloud and Digital Tools", "Logiciels, cloud et outils numériques"), templates: [
    { name: n("Productivity", "Productivité"), category: S, cycle: "monthly", reminders: [1], items: [
      { name: "Microsoft 365", provider: "Microsoft", cycle: "annual", reminders: [7], cancelUrl: "https://account.microsoft.com/services" },
      "Google Workspace", "Notion", { name: "Zoom", provider: "Zoom", cancelUrl: "https://zoom.us/billing" }] },
    { name: n("AI tools", "Outils d'IA"), category: S, cycle: "monthly", reminders: [1], items: ["Claude", "ChatGPT", "Gemini"] },
    { name: n("Cloud storage", "Stockage en ligne"), category: S, cycle: "monthly", reminders: [1], items: [
      { name: "Google One", provider: "Google", cancelUrl: "https://one.google.com/settings" }, "iCloud+", "Dropbox"] },
    { name: n("Design and creative", "Design et création"), category: S, cycle: "monthly", reminders: [3], items: [
      { name: "Adobe Creative Cloud", provider: "Adobe", cancelUrl: "https://account.adobe.com/plans" }, { name: "Canva", cycle: "annual", reminders: [7] }, "CapCut"] },
    { name: n("Security", "Sécurité"), category: S, cycle: "annual", reminders: [7], items: ["Antivirus", "VPN", "Password manager"] },
    { name: n("Websites and developers", "Sites web et développeurs"), category: T, cycle: "annual", reminders: [30, 7], currency: "USD", items: [
      "Domain name", "Web hosting", { name: "Cloudflare", provider: "Cloudflare", cancelUrl: "https://dash.cloudflare.com/" },
      { name: "GitHub", provider: "GitHub", cycle: "monthly", reminders: [3] }, { name: "Apple Developer Program", provider: "Apple" }] },
    { name: n("Business software", "Logiciels d'entreprise"), category: S, cycle: "monthly", reminders: [3], items: ["QuickBooks", "Shopify", "Mailchimp", "Salesforce"] }
  ] },
  { key: "utilities", name: n("Utilities, Telecoms and Home", "Factures, télécoms et maison"), templates: [
    { name: n("Internet and phone", "Internet et téléphone"), category: U, cycle: "monthly", reminders: [1], items: ["Data plan", "Airtime bundle", "Fibre broadband", "Starlink"] },
    { name: n("Utilities", "Factures"), category: U, cycle: "monthly", reminders: [3], items: ["Electricity", "Water", "Gas", "Waste collection"] },
    { name: n("Housing", "Logement"), category: PE, cycle: "annual", reminders: [60, 30], items: [
      "Rent", "Service charge", "Estate dues", { name: "Mortgage", cycle: "monthly", reminders: [3] }] },
    { name: n("Home services", "Services à domicile"), category: U, cycle: "monthly", reminders: [3], items: [
      "Security monitoring", "Cleaning", { name: "Pest control", cycle: "quarterly", reminders: [7] }, { name: "Generator or solar maintenance", cycle: "quarterly", reminders: [7] }] }
  ] },
  { key: "finance", name: n("Finance, Insurance and Legal Renewals", "Finance, assurances et renouvellements légaux"), templates: [
    { name: n("Insurance", "Assurances"), category: PE, cycle: "annual", reminders: [30, 7], items: [
      "Health insurance", "Life insurance", { name: "Motor insurance", category: V }, "Home insurance",
      { name: "Travel insurance", cycle: "oneoff", reminders: [14] }, { name: "Business insurance", category: PR }] },
    { name: n("Financial services", "Services financiers"), category: O, cycle: "monthly", reminders: [3], items: [
      { name: "Bank card fee", cycle: "annual", reminders: [14] }, "Investment platform", "Credit monitoring", "Accounting services"] },
    { name: n("Personal documents", "Documents personnels"), category: PE, cycle: "oneoff", reminders: [180, 60], items: [
      "Passport", { name: "Driver's licence", category: V, reminders: [60, 14] }, { name: "Visa", reminders: [90, 30] }, { name: "Residence permit", reminders: [90, 30] }] },
    { name: n("Vehicle papers", "Papiers du véhicule"), category: V, cycle: "annual", reminders: [30, 7], items: [
      "Vehicle licence", "Roadworthiness certificate", "Third-party insurance", "Tinted glass permit"] },
    { name: n("Business compliance", "Conformité d'entreprise"), category: PR, cycle: "annual", reminders: [60, 30, 7], items: [
      "CAC annual returns", "Tax filing", { name: "Trademark renewal", cycle: "years", everyN: 10, reminders: [180, 60] },
      { name: "NAFDAC registration", cycle: "years", everyN: 5, reminders: [180, 60] }, "Premises permit"] }
  ] },
  { key: "education", name: n("Education, Professional and Memberships", "Éducation, profession et adhésions"), templates: [
    { name: n("Online learning", "Formation en ligne"), category: S, cycle: "monthly", reminders: [1], items: ["Coursera", "Udemy", "LinkedIn Learning", "Duolingo", "Skillshare"] },
    { name: n("School", "École"), category: PE, cycle: "months", everyN: 4, reminders: [30, 7], items: [
      "Tuition", { name: "School portal", cycle: "annual", reminders: [14] }, { name: "Exam preparation", cycle: "monthly", reminders: [3] }, { name: "Tutoring", cycle: "monthly", reminders: [3] }] },
    { name: n("Professional", "Profession"), category: PR, cycle: "annual", reminders: [60, 30, 7], items: [
      "Annual practising licence", "Professional body dues", "Indemnity cover", "CPD programme"] },
    { name: n("Research", "Recherche"), category: PR, cycle: "annual", reminders: [30, 7], items: [
      "Journal subscription", "UpToDate", "Scopus", "Reference software", "Statistics software"] },
    { name: n("Associations", "Associations"), category: D, cycle: "annual", reminders: [30], items: [
      "Alumni body", { name: "Union dues", cycle: "monthly", reminders: [3] }, "Club", { name: "Cooperative", cycle: "monthly", reminders: [3] },
      { name: "Religious or charity pledge", cycle: "monthly", reminders: [3] }] }
  ] },
  { key: "health", name: n("Health, Fitness and Personal Care", "Santé, forme et soins personnels"), templates: [
    { name: n("Healthcare", "Santé"), category: PE, cycle: "annual", reminders: [30, 7], items: [
      "HMO plan", { name: "Telemedicine", cycle: "monthly", reminders: [3] }, { name: "Repeat medicines", cycle: "monthly", reminders: [5] }, "Routine check-up"] },
    { name: n("Fitness", "Forme"), category: PE, cycle: "monthly", reminders: [1], items: ["Gym membership", "Strava", "Fitbit Premium", "Peloton"] },
    { name: n("Wellbeing", "Bien-être"), category: PE, cycle: "monthly", reminders: [1], items: [
      { name: "Calm", cycle: "annual", reminders: [7] }, "Headspace", "Therapy platform", "Sleep or nutrition app"] },
    { name: n("Personal care", "Soins personnels"), category: PE, cycle: "monthly", reminders: [3], items: ["Razors", "Skincare", "Contact lenses", "Salon or spa membership"] }
  ] },
  { key: "lifestyle", name: n("Shopping, Food, Transport and Lifestyle", "Achats, alimentation, transport et loisirs"), templates: [
    { name: n("Shopping", "Achats"), category: PE, cycle: "monthly", reminders: [3], items: [
      { name: "Amazon Prime", provider: "Amazon", cycle: "annual", reminders: [7] }, { name: "Costco", cycle: "annual", reminders: [14] }, "Subscription box", "Clothing rental"] },
    { name: n("Food", "Alimentation"), category: PE, cycle: "monthly", reminders: [1], items: ["Meal kit", "Grocery delivery", "Coffee", "Water delivery", "Uber One"] },
    { name: n("Transport", "Transport"), category: V, cycle: "monthly", reminders: [3], items: [
      "Public transport pass", "Car leasing", { name: "Parking permit", cycle: "annual", reminders: [14] }, "Toll pass", { name: "Vehicle tracking", cycle: "annual", reminders: [14] }] },
    { name: n("Family and pets", "Famille et animaux"), category: PE, cycle: "monthly", reminders: [3], items: [
      "Childcare", "Nappies", "Toy box", "Pet food", { name: "Pet insurance", cycle: "annual", reminders: [30] }] },
    { name: n("Travel and leisure", "Voyages et loisirs"), category: PE, cycle: "annual", reminders: [14], items: [
      "Airport lounge access", "Airline club", "Timeshare", "Museum or park pass"] }
  ] },
  { key: "other", name: n("Others / Custom", "Autres / personnalisé"), templates: [
    { name: n("Custom item", "Élément personnalisé"), custom: true, category: O, cycle: "annual", reminders: [7], items: [] }
  ] },
  { key: "plans", name: n("Plans and goals", "Projets et objectifs"), templates: [
    { name: n("Planned purchase", "Achat prévu"), category: PL, cycle: "oneoff", reminders: [180, 30, 7],
      checklist: ["Set a budget", "Start saving", "Compare prices and sellers", "Buy"] },
    { name: n("Event / celebration", "Événement / fête"), category: PL, cycle: "oneoff", reminders: [90, 30, 7],
      checklist: ["Fix the date and venue", "Make the guest list", "Send invitations", "Confirm food and logistics"] },
    { name: n("Trip / travel", "Voyage"), category: PL, cycle: "oneoff", reminders: [90, 30, 7],
      checklist: ["Check passport and visa", "Book transport", "Book accommodation", "Pack"] },
    { name: n("Exam / application deadline", "Examen / date limite de candidature"), category: PL, cycle: "oneoff", reminders: [60, 14, 3],
      checklist: ["Gather documents", "Prepare / study", "Submit"] },
    { name: n("Project milestone", "Étape de projet"), category: PL, cycle: "oneoff", reminders: [30, 7, 1],
      checklist: ["Agree the scope", "Do the work", "Review", "Deliver"] },
    { name: n("Savings target date", "Objectif d'épargne"), category: PL, cycle: "oneoff", reminders: [90, 30, 7],
      checklist: ["Set the target amount", "Set a monthly amount", "Check progress"] },
    { name: n("Anniversary / birthday", "Anniversaire"), category: PL, cycle: "annual", reminders: [14, 3],
      checklist: ["Plan a gift or outing"] }
  ] }
];

// All common currency codes for the currency box
export const CURRENCIES = ["NGN", "USD", "GBP", "EUR", "GHS", "KES", "ZAR", "XAF", "XOF", "CAD", "AUD", "INR", "AED", "CNY", "JPY", "EGP", "MAD", "RWF", "UGX", "TZS"];
