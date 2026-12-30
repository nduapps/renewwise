// i18n.js - screen text. English and French are here; the other ten languages are in js/lang/ and
// are loaded only when chosen, so the app still opens quickly.
// To add a language: copy a file in js/lang/, translate the values, then add the language to LANG_LIST below,
// to the short script at the top of index.html and to APP_SHELL in sw.js.
// {n/day/days} picks the right word for the number n, in the order given in PLURALS below.

const en = {
  langName: "English",
  signInTitle: "Never miss a renewal",
  signInText: "Licences, car papers, domains, subscriptions. One list, with reminders before anything expires.",
  signInBtn: "Sign in with Google",
  signInNote: "First sign-in needs internet. After that RenewWise works offline.",
  almostReady: "Almost ready…",
  aboutInstall: "What RenewWise does and how to install it",
  privacy: "Privacy policy", deletion: "Account deletion",
  next12: "Next 12 months",
  overdue: "Overdue", thisWeek: "This week", active: "Active", trials: "Trials",
  search: "Search name, provider, notes", allCategories: "All categories",
  statusActive: "Active", statusArchived: "Archived", statusCancelled: "Cancelled", statusAll: "All",
  grpOverdue: "Overdue", grpWeek: "Due this week", grpMonth: "Due this month", grpLater: "Later", grpAll: "All items",
  emptyTitle: "No items yet.", emptyText: "Tap + to add your first licence, subscription or renewal.", noMatch: "Nothing matches these filters.",
  addItem: "Add item", editItem: "Edit item",
  template: "Template type", templateNone: "— None —",
  name: "Name", namePh: "e.g. Practising licence", category: "Category", provider: "Provider", providerPh: "e.g. Cloudflare",
  cost: "Cost", costAfterTrial: "Price after trial", currency: "Currency", cycle: "Billing cycle", everyN: "Every N",
  dueDate: "Next due / expiry date", trialEnds: "Trial ends on", leadDays: "Remind me (days before; several allowed, e.g. 30, 7, 1)",
  remindPreview: "Reminder starts on {date}.",
  isTrial: "This is a free trial", autoRenew: "Renews automatically",
  paidVia: "Paid via", paidViaPh: "e.g. Visa card, bank transfer (no card numbers)",
  cancelUrl: "Cancel / manage link", cancelUrlPh: "https://…",
  notes: "Notes", notesPh: "Login hint, where the licence is kept, contact…",
  cancel: "Cancel", save: "Save", close: "Close",
  errName: "Please enter a name.", errDate: "Please choose the date.", errCurrency: "Currency must be a 3-letter code, e.g. EUR or USD.",
  errCard: "That looks like a card or account number. Please do not store it here; write something like 'Visa card' instead.",
  errUrl: "The link must start with https://",
  saved: "Saved", savedOffline: "Saved on this phone. Will sync when online.",
  status: "Status", due: "Due", reminder: "Reminder", reminderText: "{days} {days/day/days} before · from {date}",
  cycleLbl: "Cycle", costLbl: "Cost", autoRenewLbl: "Auto-renew", yes: "Yes", no: "No", trialLbl: "Free trial",
  trialText: "Ends {date}, then {price}", inHome: "≈ {amount}",
  renewed: "Renewed", keepPaying: "Keep (start paying)", cancelTrial: "Cancel trial",
  edit: "Edit", archive: "Archive", restore: "Restore", cancelItem: "Cancel item", del: "Delete",
  openCancel: "Open cancel page", addCalendar: "Calendar file (.ics)", calRenew: "Renew: {name}", calTrial: "Trial ends: {name}", googleCal: "Google Calendar",
  priceHistory: "Price changes", noPriceChanges: "No price changes recorded.", paymentHistory: "Payment history",
  noPayments: "No payments logged yet.", loading: "Loading…", slowLoad: "This is taking longer than usual. Please check your internet connection.",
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
  refreshRates: "Refresh rates", myRatesHelp: "Leave blank to use the automatic rate. Example: 1 USD = 0.92 EUR.",
  rateRow: "1 {cur} =", ratesUpdated: "Exchange rates updated", ratesFailed: "Could not update rates. Using saved rates.",
  reminders: "Reminders",
  pushEnable: "Turn on push notifications", pushOn: "Push notifications are on for this device.", pushOff: "Push notifications are off on this device.",
  pushUnsupported: "Push notifications are not supported here. On iPhone, install the app to the home screen first (iOS 16.4 or later).",
  pushDenied: "Notifications are blocked. Allow them in your browser or phone settings.", pushEnabled: "Push notifications turned on",
  pushNoKey: "Push is not set up yet: add the VAPID key to firebase-config.js.", pushTest: "Send a test notification",
  on: "On", off: "Off",
  importBtn: "Import from a spreadsheet", impTitle: "Import items", impIntro: "Choose an Excel (.xlsx) or CSV file. Its headings must include Name and Due date.", impChoose: "Choose file", impExample: "Example file", impFound: "{n} {n/item/items} ready to add", impDup: "{n} already in your list", impSkipped: "{n} {n/line/lines} skipped: no name or no clear date", impCheck: "Please check the dates before you add.", impAdd: "Add to my list", impDone: "{n} {n/item/items} added", impBad: "This file could not be read. Save it as .xlsx or CSV and try again.", impHeadings: "No Name and Due date headings were found in this file.", impMany: "Please import up to 300 lines at a time.", impCard: "Numbers that look like card or account numbers were left out.",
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
  badZone: "Unknown time zone. Example: Europe/London",
  notifyUnsupported: "Not supported on this browser", notifyBlocked: "Notifications not allowed",
  locked: "RenewWise is locked", enterPin: "Enter your PIN", unlock: "Unlock", wrongPin: "Wrong PIN", tooMany: "Too many tries. Wait {s} seconds.",
  forgotPin: "Forgot PIN? Sign out", setupNeeded: "Setup needed: paste your Firebase config into firebase-config.js",
  setupShort: "Setup needed", firstSignIn: "First sign-in needs internet.", signInFailed: "Sign-in failed: {msg}",
  synced: "Synced", syncing: "Syncing {n}…", offline: "Offline", offlinePending: "Offline · {n} to sync", couldNotSave: "Could not save: {msg}",
  catProfessional: "Professional", catVehicle: "Vehicle", catTech: "Tech/Domains", catSoftware: "Software", catUtilities: "Utilities",
  catDues: "Dues/Society", catPersonal: "Personal", catOther: "Other",
  cyWeekly: "Weekly", cyMonthly: "Monthly", cyQuarterly: "Quarterly", cyAnnual: "Annual", cyMonths: "Every N months", cyYears: "Every N years",
  cyOneoff: "One-off expiry", everyNMonths: "Every {n} months", everyNYears: "Every {n} years", every1Month: "Every month", every1Year: "Every year",
  digestTitle: "{n} {n/renewal needs/renewals need} attention",
  needsAttention: "Needs attention ({n})", andMore: "+ {n} more below",
  remindersInfo: "Reminders appear on the app screen (Needs attention) and as phone notifications once you turn them on below.",
  pushBannerText: "🔕 Phone notifications are off on this phone. Turn them on so reminders reach you even when RenewWise is closed.", pushBannerOn: "Turn on", pushBannerLater: "Not now",
  updateReady: "A new version of RenewWise is ready.", reload: "Reload", checkUpdates: "Check for updates",
  checkingUpdates: "Checking for updates…", upToDate: "You have the latest version ({v}).",
  templatePick: "Template", templateService: "Service / item", templateChoose: "— Choose —",
  cyOneoffPlan: "One-off date", catPlans: "Plans", targetDate: "Target date", budget: "Budget",
  markDone: "Mark as done", markedDone: "Done", statusDone: "Done",
  remindersPh: "e.g. 30, 7, 1", remindersPreview: "Reminders on {dates}.", remindersText: "On {dates}",
  errReminders: "Reminder days: up to 5 numbers from 0 to 730, separated by commas (e.g. 30, 7, 1).",
  checklist: "Checklist", addStep: "Add", stepPh: "Add a step, e.g. Compare prices", noSteps: "No steps yet.",
  plansTitle: "Plans", planFree: "Free", planPremium: "Premium", comingSoon: "Coming soon",
  planOwnerName: "Owner", planOwner: "Your plan: Owner. Every feature, free forever.", planIsFree: "Your plan: Free.", planIsPremium: "Your plan: Premium.",
  premiumNote: "Premium arrives with the Play Store release. Everything in Free stays free.",
  freeFeatures: ["Up to 7 items (no limit during the web-app stage)", "All cycles, one-off expiries and free trials", "Reminder days you choose for each item", "Works offline and syncs when online", "Reminders on the app screen (Needs attention list) and daily phone (push) notifications", "Totals in your home currency with automatic or your own exchange rates", "Plans and goals with target dates, several reminders and a checklist", "Templates, cancel links and price-change log", "Calendar (.ics) and Google Calendar", "App lock PIN and CSV export", "12 languages"],
  premiumFeatures: ["Unlimited items", "Daily overdue nags until each item is dealt with", "Household or team sharing, with who pays", "Receipt and certificate backup, with photo scanning", "Spend insights: yearly cost by category and unused subscriptions", "Custom categories, themes and PDF reports", "Later, as a paid add-on: WhatsApp or SMS reminders"],
  shareApp: "Share RenewWise", shareText: "I use RenewWise to keep track of my licences, subscriptions and renewals, with reminders before anything expires. It's free:",
  linkCopied: "Link copied. Paste it into WhatsApp, SMS or email.", shareFailed: "Could not share. The link is: {url}",
};

const fr = {
  langName: "Français",
  signInTitle: "Ne manquez plus aucun renouvellement",
  signInText: "Licences, papiers du véhicule, domaines, abonnements. Une seule liste, avec des rappels avant chaque échéance.",
  signInBtn: "Se connecter avec Google",
  signInNote: "La première connexion nécessite Internet. Ensuite, RenewWise fonctionne hors ligne.",
  almostReady: "Presque prêt…",
  aboutInstall: "Découvrir RenewWise et l'installer",
  privacy: "Politique de confidentialité", deletion: "Suppression du compte",
  next12: "12 prochains mois",
  overdue: "En retard", thisWeek: "Cette semaine", active: "Actifs", trials: "Essais",
  search: "Rechercher nom, fournisseur, notes", allCategories: "Toutes catégories",
  statusActive: "Actifs", statusArchived: "Archivés", statusCancelled: "Résiliés", statusAll: "Tous",
  grpOverdue: "En retard", grpWeek: "Échéance cette semaine", grpMonth: "Échéance ce mois-ci", grpLater: "Plus tard", grpAll: "Tous les éléments",
  emptyTitle: "Aucun élément pour l'instant.", emptyText: "Touchez + pour ajouter votre première licence, abonnement ou renouvellement.", noMatch: "Aucun résultat pour ces filtres.",
  addItem: "Ajouter", editItem: "Modifier",
  template: "Type de modèle", templateNone: "— Aucun —",
  name: "Nom", namePh: "ex. Licence d'exercice", category: "Catégorie", provider: "Fournisseur", providerPh: "ex. Cloudflare",
  cost: "Montant", costAfterTrial: "Prix après l'essai", currency: "Devise", cycle: "Périodicité", everyN: "Tous les N",
  dueDate: "Prochaine échéance / expiration", trialEnds: "Fin de l'essai le", leadDays: "Me rappeler (jours avant ; plusieurs possibles, ex. 30, 7, 1)",
  remindPreview: "Le rappel commence le {date}.",
  isTrial: "C'est un essai gratuit", autoRenew: "Renouvellement automatique",
  paidVia: "Payé par", paidViaPh: "ex. carte Visa, virement (pas de numéro de carte)",
  cancelUrl: "Lien de résiliation / gestion", cancelUrlPh: "https://…",
  notes: "Notes", notesPh: "Indice de connexion, lieu du document, contact…",
  cancel: "Annuler", save: "Enregistrer", close: "Fermer",
  errName: "Veuillez saisir un nom.", errDate: "Veuillez choisir la date.", errCurrency: "La devise doit être un code de 3 lettres, ex. NGN ou EUR.",
  errCard: "Cela ressemble à un numéro de carte ou de compte. Ne l'enregistrez pas ici ; écrivez plutôt « carte Visa ».",
  errUrl: "Le lien doit commencer par https://",
  saved: "Enregistré", savedOffline: "Enregistré sur ce téléphone. Synchronisation dès le retour en ligne.",
  status: "Statut", due: "Échéance", reminder: "Rappel", reminderText: "{days} {days/jour/jours} avant · à partir du {date}",
  cycleLbl: "Périodicité", costLbl: "Montant", autoRenewLbl: "Renouv. auto", yes: "Oui", no: "Non", trialLbl: "Essai gratuit",
  trialText: "Se termine le {date}, puis {price}", inHome: "≈ {amount}",
  renewed: "Renouvelé", keepPaying: "Garder (payer)", cancelTrial: "Annuler l'essai",
  edit: "Modifier", archive: "Archiver", restore: "Restaurer", cancelItem: "Résilier", del: "Supprimer",
  openCancel: "Ouvrir la page de résiliation", addCalendar: "Fichier agenda (.ics)", calRenew: "À renouveler : {name}", calTrial: "Fin de l'essai : {name}", googleCal: "Google Agenda",
  priceHistory: "Changements de prix", noPriceChanges: "Aucun changement de prix.", paymentHistory: "Historique des paiements",
  noPayments: "Aucun paiement enregistré.", loading: "Chargement…", slowLoad: "Le chargement est plus long que d'habitude. Vérifiez votre connexion Internet.",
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
  refreshRates: "Actualiser les taux", myRatesHelp: "Laissez vide pour le taux automatique. Exemple : 1 USD = 600 XOF.",
  rateRow: "1 {cur} =", ratesUpdated: "Taux de change mis à jour", ratesFailed: "Échec de la mise à jour. Taux enregistrés utilisés.",
  reminders: "Rappels",
  pushEnable: "Activer les notifications push", pushOn: "Notifications push activées sur cet appareil.", pushOff: "Notifications push désactivées sur cet appareil.",
  pushUnsupported: "Notifications push non prises en charge ici. Sur iPhone, installez d'abord l'application sur l'écran d'accueil (iOS 16.4 ou plus).",
  pushDenied: "Notifications bloquées. Autorisez-les dans les réglages du navigateur ou du téléphone.", pushEnabled: "Notifications push activées",
  pushNoKey: "Push non configuré : ajoutez la clé VAPID dans firebase-config.js.", pushTest: "Envoyer une notification test",
  on: "Activé", off: "Désactivé",
  importBtn: "Importer depuis un tableur", impTitle: "Importer des éléments", impIntro: "Choisissez un fichier Excel (.xlsx) ou CSV. Ses titres de colonnes doivent inclure Nom et Échéance.", impChoose: "Choisir un fichier", impExample: "Fichier d'exemple", impFound: "{n} {n/élément prêt/éléments prêts} à ajouter", impDup: "{n} déjà dans votre liste", impSkipped: "{n} {n/ligne ignorée/lignes ignorées} : sans nom ou sans date claire", impCheck: "Vérifiez les dates avant d'ajouter.", impAdd: "Ajouter à ma liste", impDone: "{n} {n/élément ajouté/éléments ajoutés}", impBad: "Ce fichier n'a pas pu être lu. Enregistrez-le en .xlsx ou CSV et réessayez.", impHeadings: "Les titres Nom et Échéance sont introuvables dans ce fichier.", impMany: "Importez 300 lignes au maximum à la fois.", impCard: "Les numéros ressemblant à des numéros de carte ou de compte ont été retirés.",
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
  badZone: "Fuseau inconnu. Exemple : Africa/Abidjan",
  notifyUnsupported: "Non pris en charge par ce navigateur", notifyBlocked: "Notifications refusées",
  locked: "RenewWise est verrouillé", enterPin: "Saisissez votre code", unlock: "Déverrouiller", wrongPin: "Code incorrect", tooMany: "Trop d'essais. Attendez {s} secondes.",
  forgotPin: "Code oublié ? Se déconnecter", setupNeeded: "Configuration requise : collez votre config Firebase dans firebase-config.js",
  setupShort: "Configuration requise", firstSignIn: "La première connexion nécessite Internet.", signInFailed: "Échec de connexion : {msg}",
  synced: "Synchronisé", syncing: "Synchronisation {n}…", offline: "Hors ligne", offlinePending: "Hors ligne · {n} à synchroniser", couldNotSave: "Échec de l'enregistrement : {msg}",
  catProfessional: "Professionnel", catVehicle: "Véhicule", catTech: "Tech/Domaines", catSoftware: "Logiciels", catUtilities: "Factures",
  catDues: "Cotisations", catPersonal: "Personnel", catOther: "Autre",
  cyWeekly: "Hebdomadaire", cyMonthly: "Mensuel", cyQuarterly: "Trimestriel", cyAnnual: "Annuel", cyMonths: "Tous les N mois", cyYears: "Tous les N ans",
  cyOneoff: "Expiration unique", everyNMonths: "Tous les {n} mois", everyNYears: "Tous les {n} ans", every1Month: "Tous les mois", every1Year: "Tous les ans",
  digestTitle: "{n} {n/renouvellement/renouvellements} à traiter",
  needsAttention: "À traiter ({n})", andMore: "+ {n} autres plus bas",
  remindersInfo: "Les rappels s'affichent dans l'application (À traiter) et en notifications push une fois activées ci-dessous.",
  pushBannerText: "🔕 Les notifications sont désactivées sur ce téléphone. Activez-les pour recevoir vos rappels même application fermée.", pushBannerOn: "Activer", pushBannerLater: "Plus tard",
  updateReady: "Une nouvelle version de RenewWise est prête.", reload: "Recharger", checkUpdates: "Rechercher des mises à jour",
  checkingUpdates: "Recherche de mises à jour…", upToDate: "Vous avez la dernière version ({v}).",
  templatePick: "Modèle", templateService: "Service / élément", templateChoose: "— Choisir —",
  cyOneoffPlan: "Date unique", catPlans: "Projets", targetDate: "Date prévue", budget: "Budget",
  markDone: "Marquer comme fait", markedDone: "Fait", statusDone: "Faits",
  remindersPh: "ex. 30, 7, 1", remindersPreview: "Rappels le {dates}.", remindersText: "Le {dates}",
  errReminders: "Jours de rappel : jusqu'à 5 nombres de 0 à 730, séparés par des virgules (ex. 30, 7, 1).",
  checklist: "Étapes", addStep: "Ajouter", stepPh: "Ajouter une étape, ex. Comparer les prix", noSteps: "Aucune étape.",
  plansTitle: "Formules", planFree: "Gratuit", planPremium: "Premium", comingSoon: "Bientôt",
  planOwnerName: "Propriétaire", planOwner: "Votre formule : Propriétaire. Toutes les fonctions, gratuites à vie.", planIsFree: "Votre formule : Gratuit.", planIsPremium: "Votre formule : Premium.",
  premiumNote: "Premium arrive avec la sortie sur le Play Store. Tout ce qui est gratuit le reste.",
  freeFeatures: ["Jusqu'à 7 éléments (sans limite pendant la phase web)", "Toutes les périodicités, expirations uniques et essais gratuits", "Jours de rappel choisis pour chaque élément", "Fonctionne hors ligne et se synchronise en ligne", "Rappels dans l'application (liste À traiter) et notifications push quotidiennes", "Totaux dans votre devise avec taux automatiques ou personnels", "Projets et objectifs avec date prévue, plusieurs rappels et étapes", "Modèles, liens de résiliation et historique des prix", "Agenda (.ics) et Google Agenda", "Code PIN et export CSV", "12 langues"],
  premiumFeatures: ["Éléments illimités", "Relances quotidiennes en cas de retard", "Partage foyer ou équipe, avec qui paie", "Sauvegarde des reçus et certificats, avec scan photo", "Analyse des dépenses : coût annuel par catégorie et abonnements inutilisés", "Catégories personnalisées, thèmes et rapports PDF", "Plus tard, en option payante : rappels WhatsApp ou SMS"],
  shareApp: "Partager RenewWise", shareText: "J'utilise RenewWise pour suivre mes licences, abonnements et renouvellements, avec des rappels avant chaque échéance. C'est gratuit :",
  linkCopied: "Lien copié. Collez-le dans WhatsApp, un SMS ou un e-mail.", shareFailed: "Partage impossible. Le lien : {url}",
  presets: {
    "Company annual return": "Déclaration annuelle de société",
    "Product registration": "Enregistrement de produit",
    Newspaper: "Journal",
    Magazine: "Magazine",
    Antivirus: "Antivirus",
    "Password manager": "Gestionnaire de mots de passe",
    "Domain name": "Nom de domaine",
    "Web hosting": "Hébergement web",
    "Data plan": "Forfait internet",
    "Airtime bundle": "Forfait appels",
    "Fibre broadband": "Internet par fibre",
    Electricity: "Électricité",
    Water: "Eau",
    Gas: "Gaz",
    "Waste collection": "Collecte des déchets",
    Rent: "Loyer",
    "Service charge": "Charges",
    "Estate dues": "Cotisation de résidence",
    Mortgage: "Prêt immobilier",
    "Security monitoring": "Télésurveillance",
    Cleaning: "Ménage",
    "Pest control": "Lutte antiparasitaire",
    "Generator or solar maintenance": "Entretien du groupe électrogène ou des panneaux solaires",
    "Health insurance": "Assurance santé",
    "Life insurance": "Assurance vie",
    "Motor insurance": "Assurance auto",
    "Home insurance": "Assurance habitation",
    "Travel insurance": "Assurance voyage",
    "Business insurance": "Assurance professionnelle",
    "Bank card fee": "Frais de carte bancaire",
    "Investment platform": "Plateforme d'investissement",
    "Credit monitoring": "Suivi de crédit",
    "Accounting services": "Services comptables",
    Passport: "Passeport",
    "Driver's licence": "Permis de conduire",
    Visa: "Visa",
    "Residence permit": "Titre de séjour",
    "Vehicle licence": "Vignette du véhicule",
    "Roadworthiness certificate": "Contrôle technique",
    "Third-party insurance": "Assurance au tiers",
    "Tinted glass permit": "Autorisation de vitres teintées",
    "Tax filing": "Déclaration fiscale",
    "Trademark renewal": "Renouvellement de marque",
    "Premises permit": "Autorisation de local",
    Tuition: "Frais de scolarité",
    "School portal": "Portail scolaire",
    "Exam preparation": "Préparation aux examens",
    Tutoring: "Soutien scolaire",
    "Annual practising licence": "Licence d'exercice annuelle",
    "Professional body dues": "Cotisation à l'ordre professionnel",
    "Indemnity cover": "Responsabilité civile professionnelle",
    "CPD programme": "Programme de formation continue",
    "Journal subscription": "Abonnement à une revue scientifique",
    "Reference software": "Logiciel de références",
    "Statistics software": "Logiciel de statistiques",
    "Alumni body": "Association d'anciens élèves",
    "Union dues": "Cotisation syndicale",
    Club: "Club",
    Cooperative: "Coopérative",
    "Religious or charity pledge": "Don religieux ou caritatif",
    "HMO plan": "Mutuelle santé",
    Telemedicine: "Télémédecine",
    "Repeat medicines": "Médicaments réguliers",
    "Routine check-up": "Bilan de santé",
    "Gym membership": "Abonnement à la salle de sport",
    "Therapy platform": "Plateforme de thérapie",
    "Sleep or nutrition app": "Appli de sommeil ou de nutrition",
    Razors: "Rasoirs",
    Skincare: "Soins de la peau",
    "Contact lenses": "Lentilles de contact",
    "Salon or spa membership": "Abonnement salon ou spa",
    "Subscription box": "Box par abonnement",
    "Clothing rental": "Location de vêtements",
    "Meal kit": "Kit repas",
    "Grocery delivery": "Livraison de courses",
    Coffee: "Café",
    "Water delivery": "Livraison d'eau",
    "Public transport pass": "Abonnement transports en commun",
    "Car leasing": "Leasing auto",
    "Parking permit": "Permis de stationnement",
    "Toll pass": "Badge de péage",
    "Vehicle tracking": "Suivi du véhicule",
    Childcare: "Garde d'enfants",
    Nappies: "Couches",
    "Toy box": "Box de jouets",
    "Pet food": "Nourriture pour animaux",
    "Pet insurance": "Assurance animaux",
    "Airport lounge access": "Accès aux salons d'aéroport",
    "Airline club": "Club de compagnie aérienne",
    Timeshare: "Multipropriété",
    "Museum or park pass": "Pass musée ou parc",
    "Set a budget": "Fixer un budget",
    "Start saving": "Commencer à épargner",
    "Compare prices and sellers": "Comparer les prix et les vendeurs",
    Buy: "Acheter",
    "Fix the date and venue": "Fixer la date et le lieu",
    "Make the guest list": "Faire la liste des invités",
    "Send invitations": "Envoyer les invitations",
    "Confirm food and logistics": "Confirmer le repas et la logistique",
    "Check passport and visa": "Vérifier passeport et visa",
    "Book transport": "Réserver le transport",
    "Book accommodation": "Réserver l'hébergement",
    Pack: "Faire les valises",
    "Gather documents": "Rassembler les documents",
    "Prepare / study": "Préparer / étudier",
    Submit: "Envoyer",
    "Agree the scope": "Définir le périmètre",
    "Do the work": "Faire le travail",
    Review: "Relire",
    Deliver: "Livrer",
    "Set the target amount": "Fixer le montant visé",
    "Set a monthly amount": "Fixer un montant mensuel",
    "Check progress": "Vérifier l'avancement",
    "Plan a gift or outing": "Prévoir un cadeau ou une sortie"
  }
};

// Every language offered, with the locale used for dates and money
export const LANG_LIST = [
  ["en", "English", "en-GB"], ["es", "Español", "es-ES"], ["pt", "Português (Brasil)", "pt-BR"], ["fr", "Français", "fr-FR"],
  ["de", "Deutsch", "de-DE"], ["tr", "Türkçe", "tr-TR"], ["ru", "Русский", "ru-RU"], ["id", "Bahasa Indonesia", "id-ID"],
  ["sw", "Kiswahili", "sw"], ["ar", "العربية", "ar-u-nu-latn"], ["hi", "हिन्दी", "hi-IN"], ["zh", "简体中文", "zh-CN"]
];
const RTL = ["ar"];
const PLURALS = { ru: ["one", "few", "many"], ar: ["one", "two", "few", "many", "other"] }; // the others: ["one", "other"]

const LANGS = { en, fr };
const pack = code => LANGS[code] || (window.RW_LANG && window.RW_LANG[code]);
let current = "en";

export function hasLang(code) { return !!pack(code); }
const known = code => LANG_LIST.some(l => l[0] === code);

// Fetches a language file. Resolves to true once it is ready, or false if it could not be fetched.
export function loadLang(code) {
  if (hasLang(code)) return Promise.resolve(true);
  if (!known(code)) return Promise.resolve(false);
  return new Promise(done => {
    const s = document.createElement("script");
    s.src = "js/lang/" + code + ".js";
    s.onload = () => done(hasLang(code));
    s.onerror = () => { s.remove(); done(false); };
    document.head.appendChild(s);
  });
}

export function setLang(code) {
  current = pack(code) ? code : "en";
  document.documentElement.lang = current === "en" ? "en-GB" : current === "zh" ? "zh-CN" : current;
  document.documentElement.dir = RTL.includes(current) ? "rtl" : "ltr";
}
export function getLang() { return current; }
export function locale() { return LANG_LIST.find(l => l[0] === current)[2]; }

// "{n} {n/day/days}" -> "3 days". Arabic says "one day" and "two days" as single words, without the number.
function plural(vars, num, key, forms) {
  let cat = "other";
  try { cat = new Intl.PluralRules(current).select(Number(vars[key])); } catch (e) {}
  const list = forms.split("/"), at = (PLURALS[current] || ["one", "other"]).indexOf(cat);
  const word = list[at] || list[list.length - 1];
  return num && !(current === "ar" && (cat === "one" || cat === "two")) ? num + word : word;
}

export function t(key, vars) {
  let s = pack(current)[key] || en[key] || key;
  if (vars) {
    s = s.replace(/(\{\w+\} )?\{(\w+)\/([^}]+)\}/g, (m, num, k, forms) => plural(vars, num, k, forms));
    s = s.replace(/\{(\w+)\}/g, (m, k) => k in vars ? vars[k] : m);
  }
  return s;
}

// Returns a list (array) value for the current language
export function tList(key) {
  const v = pack(current)[key] || en[key];
  return Array.isArray(v) ? v : [];
}

// Template names, items and checklist steps are written in English in presets.js.
// Brand names have no translation and stay as they are.
export function tPreset(text) {
  const p = pack(current).presets;
  return (p && p[text]) || text;
}

// Lower case for use inside a sentence. German nouns keep their capital letter.
export function lower(s) { return current === "de" ? s : s.toLocaleLowerCase(locale()); }

// Country name in the current language, from its two-letter code
export function countryLabel(code, fallback) {
  if (current === "en") return fallback;
  try { return new Intl.DisplayNames([locale()], { type: "region" }).of(code) || fallback; } catch (e) { return fallback; }
}

// Fills every element marked data-i18n / data-i18n-ph / data-i18n-aria
export function applyI18n(root) {
  (root || document).querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
  (root || document).querySelectorAll("[data-i18n-ph]").forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  (root || document).querySelectorAll("[data-i18n-aria]").forEach(el => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
}

// The language chosen on this phone, or else the first of the phone's own languages that RenewWise has
export function detectLang() {
  try {
    const saved = localStorage.getItem("rw-lang");
    if (known(saved)) return saved;
  } catch (e) {}
  const wanted = (navigator.languages || [navigator.language || "en"]).map(l => String(l).slice(0, 2).toLowerCase());
  return wanted.map(l => l === "in" ? "id" : l).find(known) || "en";
}
