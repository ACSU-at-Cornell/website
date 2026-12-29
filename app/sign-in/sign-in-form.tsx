"use client";

import { FirebaseError } from "firebase/app";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  getFirebaseAuth,
  isCornellGoogleUser,
  welcomeName,
} from "@/lib/firebase-client";

function SignInHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4">
      <img src="/acsu-logo.png" alt="ACSU Logo" className="h-16 w-16 shrink-0 object-contain" />
      <h1 className="text-3xl font-bold">{children}</h1>
    </div>
  );
}

// Only same-site paths, so the sign-in page can't be used to bounce people elsewhere.
function safeReturnTo(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : null;
}

export function SignInForm() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    return onAuthStateChanged(auth, (currentUser) => {
      if (currentUser && !isCornellGoogleUser(currentUser)) {
        setUser(null);
        setError("Please sign in with a verified Cornell Google account");
        setLoading(false);
        void signOut(auth).catch(() => {
          setError("Unable to sign out this account. Please try again.");
        });
        return;
      }
      setUser(currentUser);
      setLoading(false);
    });
  }, []);

  const configured = Boolean(getFirebaseAuth());

  async function handleSignIn() {
    const auth = getFirebaseAuth();
    if (!auth) return;
    setError("");
    setSubmitting(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ hd: "cornell.edu" });
      const result = await signInWithPopup(auth, provider);
      // Go back where the person came from (for example the resume form), but only
      // right after a fresh sign-in, not every time they visit this page.
      const returnTo = safeReturnTo(new URLSearchParams(window.location.search).get("returnTo"));
      if (returnTo && isCornellGoogleUser(result.user)) router.push(returnTo);
    } catch (err) {
      if (
        err instanceof FirebaseError &&
        err.code === "auth/popup-closed-by-user"
      )
        return;
      setError(
        err instanceof FirebaseError && err.code === "auth/popup-blocked"
          ? "The sign-in popup was blocked. Please allow popups and try again."
          : "Unable to sign in with Google. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignOut() {
    const auth = getFirebaseAuth();
    if (!auth) return;
    setError("");
    try {
      await signOut(auth);
    } catch {
      setError("Unable to sign out. Please try again.");
    }
  }

  if (!configured) {
    return (
      <>
        <SignInHeading>Welcome!</SignInHeading>
        <p role="alert" className="mt-8 text-sm text-red-300">
          Sign-in is not configured yet. Please contact the site administrator.
        </p>
      </>
    );
  }
  if (loading)
    return (
      <>
        <SignInHeading>Welcome!</SignInHeading>
        <p className="mt-8 text-gray-400">Checking your account…</p>
      </>
    );
  if (user) {
    return (
      <>
        <SignInHeading>Welcome, {welcomeName(user)}!</SignInHeading>
        <div className="mt-8 space-y-5">
          <p className="text-gray-300">
            Signed in as{" "}
            <span className="font-semibold text-white">{user.email}</span>.
          </p>
          {error && (
            <p role="alert" className="text-sm text-red-300">
              {error}
            </p>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full rounded-lg border border-gray-700 px-4 py-3 font-semibold hover:bg-gray-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
          >
            Sign out
          </button>
        </div>
      </>
    );
  }
  return (
    <>
      <SignInHeading>Sign in to ACSU</SignInHeading>
      <div className="space-y-3 mt-5">
        <p className="text-sm text-gray-400">
          Use your Cornell Google account ending in @cornell.edu.
        </p>
        {error && (
          <p role="alert" className="text-sm text-red-300">
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={handleSignIn}
          disabled={submitting}
          className="w-full rounded-lg bg-red-600 px-4 py-3 font-semibold transition-colors hover:bg-red-700 disabled:cursor-wait disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
        >
          {submitting ? "Signing in…" : "Continue with Google"}
        </button>
      </div>
    </>
  );
}

