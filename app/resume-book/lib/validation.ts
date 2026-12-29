import { MAX_RESUME_BYTES, MAX_SKILLS, MIN_SKILLS } from "./constants";

export type FormValues = {
  name: string;
  email: string;
  year: string;
  term: string;
  majors: string[];
  minors: string[];
  college: string;
  skills: string[];
  file: File | null;
  fileError: string;
  website: string;
  github: string;
  linkedin: string;
  consent: boolean;
};

export const emptyForm: FormValues = {
  name: "",
  email: "",
  year: "",
  term: "",
  majors: [],
  minors: [],
  college: "",
  skills: [],
  file: null,
  fileError: "",
  website: "",
  github: "",
  linkedin: "",
  consent: false,
};

function isHttpsUrl(value: string, domain?: string) {
  if (!value) return true;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    return !domain || url.hostname === domain || url.hostname.endsWith(`.${domain}`);
  } catch {
    return false;
  }
}

export function checkResume(file: File) {
  if (file.type !== "application/pdf" && !/\.pdf$/i.test(file.name)) {
    return "Only PDF files are accepted";
  }
  if (file.size > MAX_RESUME_BYTES) return "File is over 5 MB";
  return "";
}

export function addSkills(current: string[], input: string) {
  const next = [...current];
  for (const raw of input.split(",")) {
    const skill = raw.trim();
    const duplicate = next.some((s) => s.toLowerCase() === skill.toLowerCase());
    if (skill && !duplicate && next.length < MAX_SKILLS) next.push(skill);
  }
  return next;
}

export function validate(form: FormValues) {
  const short = MIN_SKILLS - form.skills.length;
  return {
    name: form.name.trim() ? "" : "Enter your full name",
    email: !form.email
      ? "Enter your Cornell email"
      : /^[^@\s]+@cornell\.edu$/i.test(form.email)
        ? ""
        : "Use your @cornell.edu address",
    year: form.year ? "" : "Select a graduation year",
    term: form.term ? "" : "Select a graduation semester",
    majors: form.majors.length ? "" : "Select at least one major",
    minors: "",
    college: form.college ? "" : "Select a college",
    skills: short > 0 ? `Add ${short} more skill${short === 1 ? "" : "s"}` : "",
    file: form.file ? "" : form.fileError || "Upload your resume as a PDF",
    website: isHttpsUrl(form.website) ? "" : "Use a full https:// link",
    github: isHttpsUrl(form.github, "github.com") ? "" : "Use an https://github.com link",
    linkedin: isHttpsUrl(form.linkedin, "linkedin.com") ? "" : "Use an https://linkedin.com link",
    consent: form.consent ? "" : "You must agree for your resume to be considered",
  };
}

export type FieldKey = keyof ReturnType<typeof validate>;

export const fieldLabels: Record<FieldKey, string> = {
  name: "name",
  email: "email",
  year: "graduation year",
  term: "graduation semester",
  majors: "major",
  minors: "minors",
  college: "college",
  skills: "5+ skills",
  file: "resume PDF",
  website: "website link",
  github: "GitHub link",
  linkedin: "LinkedIn link",
  consent: "consent",
};
