"use client";

import { ArrowLeft, ArrowUpRight } from "lucide-react";
import {
  eyebrow,
  focusRing,
  primaryButton,
  secondaryButton,
  shortYear,
  skillTag,
  yearStyle,
} from "../lib/constants";
import type { Candidate } from "../lib/types";
import { CloseButton, Modal } from "./modal";

const label = "text-xs font-semibold uppercase tracking-[0.14em] text-gray-400";

// Candidate-supplied links: only https (or same-origin paths) are ever rendered.
// "Alex Chen" becomes "Alex_Chen_Resume.pdf" (first name, last name) for the Download button.
function resumeFileName(name: string) {
  const words = name.normalize("NFC").split(/\s+/).map((word) => word.replace(/[^\p{L}\p{N}-]/gu, "")).filter(Boolean);
  return `${words.join("_") || "Resume"}${words.length ? "_Resume" : ""}.pdf`;
}

function safeUrl(url?: string) {
  // blob: links are the PDFs we build ourselves from the API's base64 data (see lib/api.ts).
  return url && (url.startsWith("https://") || url.startsWith("blob:") || /^\/(?!\/)/.test(url)) ? url : undefined;
}

export function ProfileModal({
  candidate,
  onClose,
}: {
  candidate: Candidate;
  onClose: () => void;
}) {
  const style = yearStyle(candidate.year);
  const resumeUrl = typeof candidate.resume === "string" ? safeUrl(candidate.resume) : undefined;
  const links = [
    ["Website", safeUrl(candidate.website)],
    ["GitHub", safeUrl(candidate.github)],
    ["LinkedIn", safeUrl(candidate.linkedin)],
  ].filter((link): link is [string, string] => Boolean(link[1]));

  return (
    <Modal onClose={onClose} labelledBy="profile-title" className="max-w-5xl min-[900px]:h-[92vh]">
      <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto p-5 min-[900px]:grid-cols-2 min-[900px]:gap-6 min-[700px]:p-7">
      {/* On mobile this wrapper disappears (contents), so the resume preview sits right under the details and Close drops to the end. */}
      <div className="flex min-w-0 flex-col gap-5 max-[899px]:contents">
        <div className="flex items-start gap-3.5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 id="profile-title" className="text-3xl font-bold">
                {candidate.name}
              </h2>
              <span className={`rounded px-1.5 py-0.5 font-mono text-xs font-semibold ${style.tag}`}>
                <span className="sr-only">Class of {candidate.year}</span>
                <span aria-hidden="true">{shortYear(candidate.year)}</span>
              </span>
            </div>
            <p className="mt-1 break-all font-mono text-xs text-gray-400">{candidate.email}</p>
          </div>
          <CloseButton onClick={onClose} />
        </div>

        <dl className="grid grid-cols-2 gap-3">
          {[
            ["Major", candidate.major.join(", ")],
            ...(candidate.minor.length ? [["Minor", candidate.minor.join(", ")]] : []),
            ["College", candidate.college],
          ].map(([term, value]) => (
            <div key={term} className="rounded-lg border border-gray-800 bg-black/50 px-3.5 py-3">
              <dt className={label}>{term}</dt>
              <dd className="mt-1 text-sm font-semibold">{value}</dd>
            </div>
          ))}
        </dl>

        <div>
          <h3 className={`${label} mb-2`}>Skills</h3>
          <ul className="flex flex-wrap gap-1.5">
            {candidate.skills.map((skill) => (
              <li key={skill} className={skillTag}>
                {skill}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className={`${label} mb-2`}>Links</h3>
          {links.length ? (
            <div className="flex flex-wrap gap-2">
              {links.map(([name, href]) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={secondaryButton}
                >
                  {name} <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No links provided.</p>
          )}
        </div>

        <div className="mt-auto flex justify-center gap-2.5 border-t border-gray-800 pt-4 max-[899px]:order-last">
          <button type="button" onClick={onClose} className={secondaryButton}>
            Close
          </button>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-3">
        <h3 className={label}>Resume</h3>
        {resumeUrl ? (
          <>
            <iframe
              src={resumeUrl}
              title={`${candidate.name} resume`}
              className="aspect-[8.5/11] w-full rounded-xl border border-gray-800 bg-black"
            />
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 text-sm text-red-400 hover:text-red-300 ${focusRing}`}
            >
              Open in new tab <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </>
        ) : (
          <p className="flex min-h-60 flex-1 items-center justify-center rounded-xl border border-dashed border-gray-700 bg-black/50 p-6 text-center font-mono text-sm text-gray-400">
            No resume file is available for {candidate.name} yet.
          </p>
        )}
      </div>
      </div>
    </Modal>
  );
}

export function ResumeModal({
  candidate,
  onClose,
  onBack,
}: {
  candidate: Candidate;
  onClose: () => void;
  onBack: () => void;
}) {
  const url = typeof candidate.resume === "string" ? safeUrl(candidate.resume) : undefined;

  return (
    <Modal onClose={onClose} labelledBy="resume-title" className="max-w-3xl">
      <div className="flex items-center justify-between gap-4 border-b border-gray-800 px-5 py-4">
        <div className="min-w-0">
          <h2 id="resume-title" className="text-lg font-bold">
            {candidate.name} · Resume
          </h2>
          <p className="mt-0.5 font-mono text-xs text-gray-400">
            {candidate.major.join(", ")} · {candidate.year}
          </p>
        </div>
        <CloseButton onClick={onClose} />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-5">
        {url ? (
          <>
            <iframe
              src={url}
              title={`${candidate.name} resume`}
              className="h-[55vh] w-full rounded-xl border border-gray-800 bg-black"
            />
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-3 inline-flex items-center gap-1.5 text-sm text-red-400 hover:text-red-300 ${focusRing}`}
            >
              Open in new tab <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </>
        ) : (
          <p className="flex min-h-80 items-center justify-center rounded-xl border border-dashed border-gray-700 bg-black/50 p-6 text-center font-mono text-sm text-gray-400">
            No resume file is available for {candidate.name} yet.
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-800 px-5 py-4">
        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={onBack} className={secondaryButton}>
            <ArrowLeft size={16} aria-hidden="true" /> Back to profile
          </button>
          {url && (
            <a href={url} download={resumeFileName(candidate.name)} className={secondaryButton}>
              Download PDF
            </a>
          )}
          <button type="button" onClick={onClose} className={primaryButton}>
            Done
          </button>
        </div>
      </div>
    </Modal>
  );
}
