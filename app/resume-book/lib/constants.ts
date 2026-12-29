export const SPONSOR_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSfFnARc-3RkUUpLM7KTCDvldQ-6o1xYEB8Zc40UWLLt7H9WHw/viewform";

// This year plus the next four, so the list rolls forward on its own.
const THIS_YEAR = new Date().getFullYear();
export const GRAD_YEARS = Array.from({ length: 5 }, (_, i) => THIS_YEAR + i);
export const GRAD_TERMS = ["Fall", "Winter", "Spring", "Summer"];

export const MAJORS = [
  "Computer Science",
  "Information Science",
  "ECE",
  "Operations Research",
  "Mathematics",
  "Statistics",
  "Data Science",
  "Physics",
  "Economics",
  "Mechanical Engineering",
  "Civil Engineering",
  "Chemical Engineering",
  "Biomedical Engineering",
  "Biological Engineering",
  "Environmental Engineering",
  "Materials Science & Engineering",
  "Engineering Physics",
  "Aerospace Engineering",
  "Systems Engineering",
  "Applied Economics & Management",
  "Other",
];

export const COLLEGES = ["Bowers CIS", "Engineering", "Arts & Sciences", "CALS"];

// Shown as skill filters until enough real skills exist to fill the top 5.
export const DEFAULT_SKILL_FILTERS = ["Python", "SQL", "React", "Java", "TypeScript"];

export const MIN_SKILLS = 5;
export const MAX_SKILLS = 10;
export const MAX_RESUME_BYTES = 5 * 1024 * 1024;

// Colors repeat every 6 years, so any graduation year gets one without a hardcoded list.
const YEAR_STYLES: { avatar: string; tag: string }[] = [
  { avatar: "border-red-400/40 bg-red-400/10 text-red-400", tag: "bg-red-400/10 text-red-400" },
  { avatar: "border-violet-400/40 bg-violet-400/10 text-violet-400", tag: "bg-violet-400/10 text-violet-400" },
  { avatar: "border-emerald-400/40 bg-emerald-400/10 text-emerald-400", tag: "bg-emerald-400/10 text-emerald-400" },
  { avatar: "border-yellow-400/40 bg-yellow-400/10 text-yellow-400", tag: "bg-yellow-400/10 text-yellow-400" },
  { avatar: "border-orange-400/40 bg-orange-400/10 text-orange-400", tag: "bg-orange-400/10 text-orange-400" },
  { avatar: "border-blue-400/40 bg-blue-400/10 text-blue-400", tag: "bg-blue-400/10 text-blue-400" },
];

export function yearStyle(year: number) {
  return YEAR_STYLES[year % YEAR_STYLES.length];
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export const shortYear = (year: number) => "'" + String(year).slice(-2);

// Shared class strings so buttons, fields and tags match across the page.
export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400";
export const primaryButton = `inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-red-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 ${focusRing}`;
export const secondaryButton = `inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-700 bg-gray-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:border-red-500 ${focusRing}`;
export const eyebrow =
  "font-mono text-xs uppercase tracking-[0.2em] text-red-300/80";
export const panel =
  "rounded-2xl border border-gray-800 bg-gradient-to-b from-gray-900 to-black";
export const skillTag =
  "rounded-md border border-gray-700 bg-gray-800/60 px-2 py-0.5 font-mono text-xs text-gray-300";
