// One shape for both a student's submission and a directory entry.
export type Candidate = {
  name: string;
  email: string;
  year: string;
  term: string;
  major: string[];
  minor: string[];
  college: string;
  skills: string[];
  /** The PDF while submitting; a link to it once stored. */
  resume: File | string;
  website: string;
  github: string;
  linkedin: string;
  consent: boolean;
};
