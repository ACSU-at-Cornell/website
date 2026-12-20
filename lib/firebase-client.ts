import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import type { User } from "firebase/auth";

export function isCornellGoogleUser(user: User): boolean {
  return Boolean(user.emailVerified && user.email?.toLowerCase().endsWith("@cornell.edu") && user.providerData.some((provider) => provider.providerId === "google.com"));
}

export function welcomeName(user: User): string {
  return user.displayName?.trim() || user.email || "member";
}

const firebaseConfig = {
  apiKey: "AIzaSyCiHhcqzf_Fe5iJJy7ltDQJpkwzql7NYLI",
  authDomain: "acsu-website-b04e0.firebaseapp.com",
  projectId: "acsu-website-b04e0",
  storageBucket: "acsu-website-b04e0.firebasestorage.app",
  messagingSenderId: "281738901907",
  appId: "1:281738901907:web:9301796aca4931e7d91066",
  measurementId: "G-WRT8H84CYY",
};

export function getFirebaseAuth() {
  if (Object.values(firebaseConfig).some((value) => !value)) return null;
  return getAuth(getApps().length ? getApp() : initializeApp(firebaseConfig));
}
