// RenewWise - Firebase configuration
// Replace every "PASTE_..." value with the values from:
// Firebase console > Project settings > General > Your apps > Web app > SDK setup and configuration > Config
// These values are public identifiers, not secrets. Your data is protected by firestore.rules.

export const firebaseConfig = {
  apiKey: "AIzaSyCDvoJnazVypXmo0TaeKr-rTq-39dRh9xs",
  authDomain: "renewwise-59977.firebaseapp.com",
  projectId: "renewwise-59977",
  storageBucket: "renewwise-59977.firebasestorage.app",
  messagingSenderId: "636095153429",
  appId: "1:636095153429:web:023e9259f2be0145d7d51c"
};

// App-wide defaults (users can change these in Settings)
export const APP_DEFAULTS = {
  appName: "RenewWise",
  appId: "com.nduapps.renewwise", // Android package name for the Play Store build (Phase 3)
  country: "Nigeria",
  homeCurrency: "NGN",
  timeZone: "Africa/Lagos",
  supportEmail: "handyapps.mid26@gmail.com" // shown on privacy and delete-account pages
};
