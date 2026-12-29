// The only file that talks to the backend. See ../BACKEND.md for the contract.
import type { Candidate } from "./types";

const API_URL = (process.env.NEXT_PUBLIC_RESUME_BOOK_API_URL ?? "").replace(/\/$/, "");
const isDev = process.env.NODE_ENV === "development";

/**
 * live: API URL configured.
 * mock: local development without an API. Nothing is sent anywhere.
 * unavailable: deployed without an API. Submission is off.
 */
export const apiMode: "live" | "mock" | "unavailable" = API_URL ? "live" : isDev ? "mock" : "unavailable";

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

export async function submitResume(submission: Candidate): Promise<void> {
  if (apiMode === "mock") {
    await new Promise((resolve) => setTimeout(resolve, 600));
    return;
  }
  if (apiMode !== "live") throw new Error("Submissions are not open yet.");

  const body = new FormData();
  const { resume, skills, major, minor, ...fields } = submission;
  Object.entries(fields).forEach(([key, value]) => body.append(key, String(value)));
  skills.forEach((skill) => body.append("skills", skill));
  major.forEach((value) => body.append("major", value));
  minor.forEach((value) => body.append("minor", value));
  if (resume instanceof File) body.append("resume", resume);

  const response = await fetch(`${API_URL}/submissions`, {
    method: "POST",
    credentials: "include",
    body,
  });
  if (!response.ok) {
    throw new Error(`Submission failed (${response.status}). Please try again.`);
  }
}
