// The only file that talks to the backend. See ../BACKEND.md for the contract.
import type { Candidate } from "./types";

// Same pattern as getEmails on the events page: use the env var if set, otherwise the
// production backend, so a deployed build works without any extra setup.
const DEFAULT_API_URL = "https://website-backend-six-iota.vercel.app";
const API_URL = (process.env.NEXT_PUBLIC_RESUME_BOOK_API_URL || DEFAULT_API_URL).replace(/\/$/, "");
const isDev = process.env.NODE_ENV === "development";

/**
 * live: API URL configured.
 * mock: local development without an API. Nothing is sent anywhere.
 * unavailable: deployed without an API. Submission is off.
 */
export const apiMode: "live" | "mock" | "unavailable" = API_URL ? "live" : isDev ? "mock" : "unavailable";

export const usingSampleData = isDev && !API_URL;

// What GET /api/resumes returns for each record (see website_backend/api/resumes/route.ts).
type StoredResume = {
  id: string;
  name: string;
  email: string;
  year: string;
  college: string;
  major?: string[];
  minor?: string[];
  skills?: string[];
  website?: string;
  github?: string;
  linkedin?: string;
  consent?: boolean;
  // The PDF is stored as base64 text inside the Firestore document.
  resume?: { name: string; contentType: string; data: string };
};

// Turn the stored base64 text back into a PDF the browser can show and download.
function resumeToUrl(file: StoredResume["resume"]): string {
  if (!file?.data) return "";
  try {
    const bytes = Uint8Array.from(atob(file.data), (char) => char.charCodeAt(0));
    return URL.createObjectURL(new Blob([bytes], { type: file.contentType || "application/pdf" }));
  } catch {
    return "";
  }
}

function toCandidate(record: StoredResume): Candidate {
  return {
    name: record.name,
    email: record.email,
    year: record.year,
    college: record.college,
    major: record.major ?? [],
    minor: record.minor ?? [],
    skills: record.skills ?? [],
    website: record.website ?? "",
    github: record.github ?? "",
    linkedin: record.linkedin ?? "",
    consent: record.consent ?? true,
    resume: resumeToUrl(record.resume),
  };
}

const PAGE_SIZE = 100;
const MAX_PAGES = 50; // safety stop so a bad cursor can never loop forever

export async function getCandidates(): Promise<Candidate[]> {
  if (API_URL) {
    const candidates: Candidate[] = [];
    let cursor: string | null = null;
    for (let page = 0; page < MAX_PAGES; page++) {
      const url = new URL(`${API_URL}/api/resumes`);
      url.searchParams.set("limit", String(PAGE_SIZE));
      if (cursor) url.searchParams.set("cursor", cursor);
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Candidates request failed (${response.status})`);
      const data: { resumes: StoredResume[]; nextCursor: string | null } = await response.json();
      candidates.push(...data.resumes.map(toCandidate));
      cursor = data.nextCursor;
      if (!cursor) break;
    }
    return candidates;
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

  // No cookies: the backend allows any origin, which browsers refuse to combine with credentials.
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/resumes`, {
      method: "POST",
      body,
    });
  } catch {
    // fetch only throws when the server can't be reached at all (offline, wrong URL, blocked).
    throw new Error("Couldn't reach the server. Check your connection and try again.");
  }
  if (!response.ok) {
    throw new Error(`Submission failed (${response.status}). Please try again.`);
  }
}
