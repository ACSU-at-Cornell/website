export const SPONSOR_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSfFnARc-3RkUUpLM7KTCDvldQ-6o1xYEB8Zc40UWLLt7H9WHw/viewform";

export const FILTER_YEARS = [2025, 2026, 2027, 2028, 2029, 2030];
export const JOIN_YEARS = [2027, 2028, 2029, 2030];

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

export const SKILL_FILTERS = [
  "Python",
  "C++",
  "React",
  "PyTorch",
  "Rust",
  "TypeScript",
];

export const MIN_SKILLS = 5;
export const MAX_SKILLS = 10;
export const MAX_RESUME_BYTES = 5 * 1024 * 1024;

const YEAR_STYLES: Record<number, { avatar: string; tag: string }> = {
  2025: { avatar: "border-blue-400/40 bg-blue-400/10 text-blue-400", tag: "bg-blue-400/10 text-blue-400" },
  2026: { avatar: "border-red-400/40 bg-red-400/10 text-red-400", tag: "bg-red-400/10 text-red-400" },
  2027: { avatar: "border-violet-400/40 bg-violet-400/10 text-violet-400", tag: "bg-violet-400/10 text-violet-400" },
  2028: { avatar: "border-emerald-400/40 bg-emerald-400/10 text-emerald-400", tag: "bg-emerald-400/10 text-emerald-400" },
  2029: { avatar: "border-yellow-400/40 bg-yellow-400/10 text-yellow-400", tag: "bg-yellow-400/10 text-yellow-400" },
  2030: { avatar: "border-orange-400/40 bg-orange-400/10 text-orange-400", tag: "bg-orange-400/10 text-orange-400" },
};

export function yearStyle(year: number) {
  return (
    YEAR_STYLES[year] ?? {
      avatar: "border-gray-600 bg-gray-800 text-gray-300",
      tag: "bg-gray-800 text-gray-300",
    }
  );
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
