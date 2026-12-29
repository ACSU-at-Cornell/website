export type Candidate = {
  netid: string;
  name: string;
  email: string;
  college: string;
  major: string[];
  minor: string[];
  year: number;
  skills: string[];
  website?: string;
  github?: string;
  linkedin?: string;
  resumeUrl?: string;
};

export type Session = {
  netid: string;
  name: string;
  email: string;
};

export type Submission = {
  name: string;
  email: string;
  year: string;
  term: string;
  major: string[];
  minor: string[];
  college: string;
  skills: string[];
  resume: File;
  website: string;
  github: string;
  linkedin: string;
  consent: boolean;
};
