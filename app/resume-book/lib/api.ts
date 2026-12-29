// The only file that talks to the backend. See ../BACKEND.md for the contract.
import type { Candidate, Session, Submission } from "./types";

const LOGIN_URL = process.env.NEXT_PUBLIC_RESUME_BOOK_LOGIN_URL ?? "";
const API_URL = (process.env.NEXT_PUBLIC_RESUME_BOOK_API_URL ?? "").replace(/\/$/, "");
const isDev = process.env.NODE_ENV === "development";

/**
 * live: both endpoints configured.
 * mock: local development without endpoints. Nothing is sent anywhere.
 * unavailable: deployed without endpoints. Sign-in and submission are off.
 */
export const authMode: "live" | "mock" | "unavailable" =
  LOGIN_URL && API_URL ? "live" : isDev ? "mock" : "unavailable";

export const usingSampleData = isDev && !API_URL;

export async function getCandidates(): Promise<Candidate[]> {
  if (API_URL) {
    const response = await fetch(`${API_URL}/candidates`, { credentials: "include" });
    if (!response.ok) throw new Error(`Candidates request failed (${response.status})`);
    const data: { candidates: Candidate[] } = await response.json();
    return data.candidates;
  }
  // Inline check so the sample profiles are left out of production builds.
  if (process.env.NODE_ENV === "development") {
    return (await import("./sample-candidates")).sampleCandidates;
  }
  return [];
}

export async function getSession(): Promise<Session | null> {
  if (authMode !== "live") return null;
  const response = await fetch(`${API_URL}/session`, { credentials: "include" });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`Session request failed (${response.status})`);
  return response.json();
}

/** Live mode leaves the page for SSO and resolves with null. */
export async function signIn(): Promise<Session | null> {
  if (authMode === "live") {
    const returnTo = new URL(window.location.href);
    const login = new URL(LOGIN_URL, window.location.origin);
    login.searchParams.set("returnTo", returnTo.toString());
    window.location.assign(login.toString());
    return null;
  }
  if (authMode === "mock") {
    await new Promise((resolve) => setTimeout(resolve, 600));
    return { netid: "mock123", name: "Sample Student", email: "mock123@cornell.edu" };
  }
  throw new Error("NetID sign-in is not available yet.");
}

export async function submitResume(submission: Submission): Promise<void> {
  if (authMode === "mock") {
    await new Promise((resolve) => setTimeout(resolve, 600));
    return;
  }
  if (authMode !== "live") throw new Error("Submissions are not open yet.");

  const body = new FormData();
  const { resume, skills, major, minor, ...fields } = submission;
  Object.entries(fields).forEach(([key, value]) => body.append(key, String(value)));
  skills.forEach((skill) => body.append("skills", skill));
  major.forEach((value) => body.append("major", value));
  minor.forEach((value) => body.append("minor", value));
  body.append("resume", resume);

  const response = await fetch(`${API_URL}/submissions`, {
    method: "POST",
    credentials: "include",
    body,
  });
  if (!response.ok) {
    throw new Error(`Submission failed (${response.status}). Please try again.`);
  }
}
