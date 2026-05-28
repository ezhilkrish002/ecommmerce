// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

// ✅ Paste YOUR Firebase config here (from Firebase Console → Project Settings)
const firebaseConfig = {
  apiKey: "AIzaSyDU4wlrCLoU-xLZd49ZMhuvQPgQwkFR5pg",
  authDomain: "krish-ecommerz.firebaseapp.com",
  projectId: "krish-ecommerz",
  storageBucket: "krish-ecommerz.firebasestorage.app",
  messagingSenderId: "1037805610470",
  appId: "1:1037805610470:web:6f14e897948653c534a227",
  measurementId: "G-DK9RXBW435"
};

const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);

export const auth = getAuth(app);

// ── Google provider ───────────────────────────────────────────────────────────
// Force account selection every time (so user can switch Google accounts)
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });