// i18n.js - all screen text, in English and French.
// To add a language: copy the "en" block, translate the values, and add it to LANGS.

const en = {
  langName: "English",
  signInTitle: "Never miss a renewal",
  signInText: "Licences, car papers, domains, subscriptions. One list, with reminders before anything expires.",
  signInBtn: "Sign in with Google",
  signInNote: "First sign-in needs internet. After that RenewWise works offline.",
  privacy: "Privacy policy", deletion: "Account deletion",
  next12: "Next 12 months", approxTotal: "≈ {amount} in {cur}",
  overdue: "Overdue", thisWeek: "This week", active: "Active", trials: "Trials",
  search: "Search name, provider, notes", allCategories: "All categories",
  statusActive: "Active", statusArchived: "Archived", statusCancelled: "Cancelled", statusAll: "All",
  grpOverdue: "Overdue", grpWeek: "Due this week", grpMonth: "Due this month", grpLater: "Later", grpAll: "All items",
  emptyTitle: "No items yet.", emptyText: "Tap + to add your first licence, subscription or renewal.", noMatch: "Nothing matches these filters.",
  addItem: "Add item", editItem: "Edit item",
  template: "Start from a template", templateNone: "— None —", templateCountry: "Common in {country}", templateGlobal: "Popular services",
  name: "Name", namePh: "e.g. Practising licence", category: "Category", provider: "Provider", providerPh: "e.g. Cloudflare",
  cost: "Cost", costAfterTrial: "Price after trial", currency: "Currency", cycle: "Billing cycle", everyN: "Every N",
  dueDate: "Next due / expiry date", trialEnds: "Trial ends on", leadDays: "Remind me (days before)",
  remindPreview: "Reminder starts on {date}.",
  isTrial: "This is a free trial", autoRenew: "Renews automatically",
  paidVia: "Paid via", paidViaPh: "e.g. GTB card, bank transfer (no card numbers)",
  cancelUrl: "Cancel / manage link", cancelUrlPh: "https://…",
  notes: "Notes", notesPh: "Login hint, where the licence is kept, contact…",
  cancel: "Cancel", save: "Save", close: "Close",
  errName: "Please enter a name.", errDate: "Please choose the date.", errCurrency: "Currency must be a 3-letter code, e.g. NGN or USD.",
  errCard: "That looks like a card or account number. Please do not store it here; write something like 'GTB card' instead.",
  errUrl: "The link must start with https://",
  saved: "Saved", savedOffline: "Saved on this phone. Will sync when online.",
  status: "Status", due: "Due", reminder: "Reminder", reminderText: "{days} day(s) before · from {date}",
  cycleLbl: "Cycle", costLbl: "Cost", autoRenewLbl: "Auto-renew", yes: "Yes", no: "No", trialLbl: "Free trial",
  trialText: "Ends {date}, then {price}", inHome: "≈ {amount}",
  renewed: "Renewed", keepPaying: "Keep (start paying)", cancelTrial: "Cancel trial",
  edit: "Edit", archive: "Archive", restore: "Restore", cancelItem: "Cancel item", del: "Delete",
  openCancel: "Open cancel page", addCalendar: "Calendar file (.ics)", googleCal: "Google Calendar",
  priceHistory: "Price changes", noPriceChanges: "No price changes recorded.", paymentHistory: "Payment history",
  noPayments: "No payments logged yet.", loading: "Loading…",
  confirmDelete: "Delete \"{name}\" and its payment history? This cannot be undone.",
  archived: "Archived", restored: "Restored", markedCancelled: "Marked as cancelled", deleted: "Deleted",
  renewTitle: "Mark as renewed", keepTitle: "Trial ends: start paying", amountPaid: "Amount paid", datePaid: "Date paid",
  newDue: "New due date", note: "Note", optional: "Optional", saveRenewal: "Save renewal",
  renewHintCycle: "Moved forward one cycle ({cycle}). You can change it.", renewHintOneoff: "One-off item: enter the new expiry date from the renewed document.",
  checkDates: "Please check the dates.", renewedToast: "Renewed. Next due {date}", trialKept: "Trial converted. Next payment {date}",
  dueToday: "Due today", dueTomorrow: "Due tomorrow", overdue1: "1 day overdue", overdueN: "{n} days overdue", inDays: "In {n} days",
  auto: "auto", trialBadge: "trial",
  settings: "Settings", plan: "Plan", region: "Region and language", country: "Country", otherCountry: "Other",
  homeCurrency: "Home currency", timeZone: "Time zone", dateFormat: "Date format", dfAuto: "Automatic (20 Dec 2026)",
  dfDMY: "DD/MM/YYYY", dfMDY: "MM/DD/YYYY", dfYMD: "YYYY-MM-DD", language: "Language",
  applyCountry: "Use {cur} and {tz} for {country}?",
  rates: "Exchange rates", ratesStatus: "Rates updated {when}. Totals are shown in {cur}.", ratesNone: "No exchange rates yet. Connect to the internet or enter your own rates below.",
  refreshRates: "Refresh rates", myRates: "My own rates (optional)", myRatesHelp: "Leave blank to use the automatic rate. Example: 1 USD = 1550 NGN.",
  rateRow: "1 {cur} =", ratesUpdated: "Exchange rates updated", ratesFailed: "Could not update rates. Using saved rates.",
  reminders: "Reminders", emailDigest: "Daily email digest of due items",
  pushEnable: "Turn on push notifications", pushOn: "Push notifications are on for this device.", pushOff: "Push notifications are off on this device.",
  pushUnsupported: "Push notifications are not supported here. On iPhone, install the app to the home screen first (iOS 16.4 or later).",
  pushDenied: "Notifications are blocked. Allow them in your browser or phone settings.", pushEnabled: "Push notifications turned on",
  pushNoKey: "Push is not set up yet: add the VAPID key to firebase-config.js.", pushTest: "Send a test notification",
  security: "Security", lockSet: "Set app lock PIN", lockChange: "Change PIN", lockRemove: "Remove app lock",
  lockOnText: "App lock is on for this device.", lockOffText: "App lock is off.",
  pinNew: "Choose a 4 to 6 digit PIN", pinConfirm: "Type the PIN again", pinMismatch: "The PINs did not match.", pinInvalid: "Use 4 to 6 digits.",
  lockSaved: "App lock turned on", lockRemoved: "App lock removed",
  data: "Your data", exportCsv: "Export to spreadsheet (CSV)", exportIcs: "Export all to calendar (.ics)", exported: "File downloaded",
  account: "Account", signOut: "Sign out", deleteAccount: "Delete my account and data",
  confirmSignOut: "Sign out? Data waiting to sync on this phone may be lost if you sign out while offline.",
  deletePrompt: "This permanently deletes your account and ALL your items and payments.\nType DELETE to confirm.",
  needOnline: "Connect to the internet to delete your account.", deleting: "Deleting…", deletedAccount: "Your account and data have been deleted.",
  deleteFailed: "Deletion did not finish: {msg}. Please try again.", saveSettings: "Save settings", settingsSaved: "Settings saved",
  badZone: "Unknown time zone. Example: Africa/Lagos", allowNotify: "Allow notifications on this device",
  notifyAllowed: "Notifications allowed", notifyUnsupported: "Not supported on this browser", notifyBlocked: "Notifications not allowed",
  locked: "RenewWise is locked", enterPin: "Enter your PIN", unlock: "Unlock", wrongPin: "Wrong PIN", tooMany: "Too many tries. Wait {s} seconds.",
  forgotPin: "Forgot PIN? Sign out", setupNeeded: "Setup needed: paste your Firebase config into firebase-config.js",
  setupShort: "Setup needed", firstSignIn: "First sign-in needs internet.", signInFailed: "Sign-in failed: {msg}",
  synced: "Synced", syncing: "Syncing {n}…", offline: "Offline", offlinePending: "Offline · {n} to sync", couldNotSave: "Could not save: {msg}",
  catProfessional: "Professional", catVehicle: "Vehicle", catTech: "Tech/Domains", catSoftware: "Software", catUtilities: "Utilities",
  catDues: "Dues/Society", catPersonal: "Personal", catOther: "Other",
  cyWeekly: "Weekly", cyMonthly: "Monthly", cyQuarterly: "Quarterly", cyAnnual: "Annual", cyMonths: "Every N months", cyYears: "Every N years",
  cyOneoff: "One-off expiry", everyNMonths: "Every {n} months", everyNYears: "Every {n} years", every1Month: "Every month", every1Year: "Every year",
  digestTitle: "{n} renewal(s) need attention", version: "Version"
};

const fr = {
  langName: "Français",
  signInTitle: "Ne manquez plus aucun renouvellement",
  signInText: "Licences, papiers du véhicule, domaines, abonnements. Une seule liste, avec des rappels avant chaque échéance.",
  signInBtn: "Se connecter avec Google",
  signInNote: "La première connexion nécessite Internet. Ensuite, RenewWise fonctionne hors ligne.",
  privacy: "Politique de confidentialité", deletion: "Suppression du compte",
  next12: "12 prochains mois", approxTotal: "≈ {amount} en {cur}",
  overdue: "En retard", thisWeek: "Cette semaine", active: "Actifs", trials: "Essais",
  search: "Rechercher nom, fournisseur, notes", allCategories: "Toutes catégories",
  statusActive: "Actifs", statusArchived: "Archivés", statusCancelled: "Résiliés", statusAll: "Tous",
  grpOverdue: "En retard", grpWeek: "Échéance cette semaine", grpMonth: "Échéance ce mois-ci", grpLater: "Plus tard", grpAll: "Tous les éléments",
  emptyTitle: "Aucun élément pour l'instant.", emptyText: "Touchez + pour ajouter votre première licence, abonnement ou renouvellement.", noMatch: "Aucun résultat pour ces filtres.",
  addItem: "Ajouter", editItem: "Modifier",
  template: "Partir d'un modèle", templateNone: "— Aucun —", templateCountry: "Courant en {country}", templateGlobal: "Services populaires",
  name: "Nom", namePh: "ex. Licence d'exercice", category: "Catégorie", provider: "Fournisseur", providerPh: "ex. Cloudflare",
  cost: "Montant", costAfterTrial: "Prix après l'essai", currency: "Devise", cycle: "Périodicité", everyN: "Tous les N",
  dueDate: "Prochaine échéance / expiration", trialEnds: "Fin de l'essai le", leadDays: "Me rappeler (jours avant)",
  remindPreview: "Le rappel commence le {date}.",
  isTrial: "C'est un essai gratuit", autoRenew: "Renouvellement automatique",
  paidVia: "Payé par", paidViaPh: "ex. carte GTB, virement (pas de numéro de carte)",
  cancelUrl: "Lien de résiliation / gestion", cancelUrlPh: "https://…",
  notes: "Notes", notesPh: "Indice de connexion, lieu du document, contact…",
  cancel: "Annuler", save: "Enregistrer", close: "Fermer",
  errName: "Veuillez saisir un nom.", errDate: "Veuillez choisir la date.", errCurrency: "La devise doit être un code de 3 lettres, ex. NGN ou EUR.",
  errCard: "Cela ressemble à un numéro de carte ou de compte. Ne l'enregistrez pas ici ; écrivez plutôt « carte GTB ».",
  errUrl: "Le lien doit commencer par https://",
  saved: "Enregistré", savedOffline: "Enregistré sur ce téléphone. Synchronisation dès le retour en ligne.",
  status: "Statut", due: "Échéance", reminder: "Rappel", reminderText: "{days} jour(s) avant · à partir du {date}",
  cycleLbl: "Périodicité", costLbl: "Montant", autoRenewLbl: "Renouv. auto", yes: "Oui", no: "Non", trialLbl: "Essai gratuit",
  trialText: "Se termine le {date}, puis {price}", inHome: "≈ {amount}",
  renewed: "Renouvelé", keepPaying: "Garder (payer)", cancelTrial: "Annuler l'essai",
  edit: "Modifier", archive: "Archiver", restore: "Restaurer", cancelItem: "Résilier", del: "Supprimer",
  openCancel: "Ouvrir la page de résiliation", addCalendar: "Fichier agenda (.ics)", googleCal: "Google Agenda",
  priceHistory: "Changements de prix", noPriceChanges: "Aucun changement de prix.", paymentHistory: "Historique des paiements",
  noPayments: "Aucun paiement enregistré.", loading: "Chargement…",
  confirmDelete: "Supprimer « {name} » et son historique ? Action irréversible.",
  archived: "Archivé", restored: "Restauré", markedCancelled: "Marqué comme résilié", deleted: "Supprimé",
  renewTitle: "Marquer comme renouvelé", keepTitle: "Fin de l'essai : commencer à payer", amountPaid: "Montant payé", datePaid: "Date du paiement",
  newDue: "Nouvelle échéance", note: "Note", optional: "Facultatif", saveRenewal: "Enregistrer",
  renewHintCycle: "Avancé d'une période ({cycle}). Vous pouvez la modifier.", renewHintOneoff: "Élément ponctuel : saisissez la nouvelle date d'expiration.",
  checkDates: "Vérifiez les dates.", renewedToast: "Renouvelé. Prochaine échéance {date}", trialKept: "Essai converti. Prochain paiement {date}",
  dueToday: "Aujourd'hui", dueTomorrow: "Demain", overdue1: "1 jour de retard", overdueN: "{n} jours de retard", inDays: "Dans {n} jours",
  auto: "auto", trialBadge: "essai",
  settings: "Paramètres", plan: "Formule", region: "Région et langue", country: "Pays", otherCountry: "Autre",
  homeCurrency: "Devise principale", timeZone: "Fuseau horaire", dateFormat: "Format de date", dfAuto: "Automatique (20 déc. 2026)",
  dfDMY: "JJ/MM/AAAA", dfMDY: "MM/JJ/AAAA", dfYMD: "AAAA-MM-JJ", language: "Langue",
  applyCountry: "Utiliser {cur} et {tz} pour {country} ?",
  rates: "Taux de change", ratesStatus: "Taux mis à jour {when}. Totaux affichés en {cur}.", ratesNone: "Pas encore de taux. Connectez-vous à Internet ou saisissez vos taux ci-dessous.",
  refreshRates: "Actualiser les taux", myRates: "Mes propres taux (facultatif)", myRatesHelp: "Laissez vide pour le taux automatique. Exemple : 1 USD = 600 XOF.",
  rateRow: "1 {cur} =", ratesUpdated: "Taux de change mis à jour", ratesFailed: "Échec de la mise à jour. Taux enregistrés utilisés.",
  reminders: "Rappels", emailDigest: "Récapitulatif quotidien par e-mail",
  pushEnable: "Activer les notifications push", pushOn: "Notifications push activées sur cet appareil.", pushOff: "Notifications push désactivées sur cet appareil.",
  pushUnsupported: "Notifications push non prises en charge ici. Sur iPhone, installez d'abord l'application sur l'écran d'accueil (iOS 16.4 ou plus).",
  pushDenied: "Notifications bloquées. Autorisez-les dans les réglages du navigateur ou du téléphone.", pushEnabled: "Notifications push activées",
  pushNoKey: "Push non configuré : ajoutez la clé VAPID dans firebase-config.js.", pushTest: "Envoyer une notification test",
  security: "Sécurité", lockSet: "Définir un code PIN", lockChange: "Changer le code", lockRemove: "Retirer le verrouillage",
  lockOnText: "Verrouillage activé sur cet appareil.", lockOffText: "Verrouillage désactivé.",
  pinNew: "Choisissez un code de 4 à 6 chiffres", pinConfirm: "Saisissez à nouveau le code", pinMismatch: "Les codes ne correspondent pas.", pinInvalid: "Utilisez 4 à 6 chiffres.",
  lockSaved: "Verrouillage activé", lockRemoved: "Verrouillage retiré",
  data: "Vos données", exportCsv: "Exporter vers un tableur (CSV)", exportIcs: "Tout exporter vers l'agenda (.ics)", exported: "Fichier téléchargé",
  account: "Compte", signOut: "Se déconnecter", deleteAccount: "Supprimer mon compte et mes données",
  confirmSignOut: "Se déconnecter ? Les données non synchronisées peuvent être perdues hors ligne.",
  deletePrompt: "Ceci supprime définitivement votre compte et TOUS vos éléments et paiements.\nTapez DELETE pour confirmer.",
  needOnline: "Connectez-vous à Internet pour supprimer votre compte.", deleting: "Suppression…", deletedAccount: "Votre compte et vos données ont été supprimés.",
  deleteFailed: "Suppression inachevée : {msg}. Réessayez.", saveSettings: "Enregistrer", settingsSaved: "Paramètres enregistrés",
  badZone: "Fuseau inconnu. Exemple : Africa/Abidjan", allowNotify: "Autoriser les notifications sur cet appareil",
  notifyAllowed: "Notifications autorisées", notifyUnsupported: "Non pris en charge par ce navigateur", notifyBlocked: "Notifications refusées",
  locked: "RenewWise est verrouillé", enterPin: "Saisissez votre code", unlock: "Déverrouiller", wrongPin: "Code incorrect", tooMany: "Trop d'essais. Attendez {s} secondes.",
  forgotPin: "Code oublié ? Se déconnecter", setupNeeded: "Configuration requise : collez votre config Firebase dans firebase-config.js",
  setupShort: "Configuration requise", firstSignIn: "La première connexion nécessite Internet.", signInFailed: "Échec de connexion : {msg}",
  synced: "Synchronisé", syncing: "Synchronisation {n}…", offline: "Hors ligne", offlinePending: "Hors ligne · {n} à synchroniser", couldNotSave: "Échec de l'enregistrement : {msg}",
  catProfessional: "Professionnel", catVehicle: "Véhicule", catTech: "Tech/Domaines", catSoftware: "Logiciels", catUtilities: "Factures",
  catDues: "Cotisations", catPersonal: "Personnel", catOther: "Autre",
  cyWeekly: "Hebdomadaire", cyMonthly: "Mensuel", cyQuarterly: "Trimestriel", cyAnnual: "Annuel", cyMonths: "Tous les N mois", cyYears: "Tous les N ans",
  cyOneoff: "Expiration unique", everyNMonths: "Tous les {n} mois", everyNYears: "Tous les {n} ans", every1Month: "Tous les mois", every1Year: "Tous les ans",
  digestTitle: "{n} renouvellement(s) à traiter", version: "Version"
};

export const LANGS = { en, fr };
let current = "en";

export function setLang(code) {
  current = LANGS[code] ? code : "en";
  document.documentElement.lang = current === "fr" ? "fr" : "en-GB";
}
export function getLang() { return current; }

export function t(key, vars) {
  let s = (LANGS[current] && LANGS[current][key]) || en[key] || key;
  if (vars) Object.keys(vars).forEach(k => { s = s.split("{" + k + "}").join(vars[k]); });
  return s;
}

// Fills every element marked data-i18n / data-i18n-ph / data-i18n-aria
export function applyI18n(root) {
  (root || document).querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
  (root || document).querySelectorAll("[data-i18n-ph]").forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  (root || document).querySelectorAll("[data-i18n-aria]").forEach(el => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
}

// Best guess from the phone's language on first use
export function detectLang() {
  try { return (navigator.language || "en").toLowerCase().startsWith("fr") ? "fr" : "en"; } catch (e) { return "en"; }
}
