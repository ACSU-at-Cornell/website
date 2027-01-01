import { FileText } from "lucide-react";
import { focusRing, shortYear, skillTag, yearStyle } from "../lib/constants";
import type { Candidate } from "../lib/types";
import { CandidateLinks } from "./candidate-links";

export function CandidateCard({
  candidate,
  onOpen,
  onResume,
}: {
  candidate: Candidate;
  onOpen: () => void;
  onResume: () => void;
}) {
  const style = yearStyle(candidate.year);
  const extra = candidate.skills.length - 3;

  return (
    <article className="relative flex min-w-0 flex-1 flex-col gap-3.5 rounded-xl border border-gray-800 bg-gray-900/60 p-5 transition duration-150 hover:-translate-y-0.5 hover:border-gray-600 hover:bg-gray-900">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="min-w-0 text-xl font-semibold leading-snug">
              {/* The ::after overlay makes the whole card open the profile. */}
              <button
                type="button"
                onClick={onOpen}
                aria-label={`Open profile: ${candidate.name}`}
                className="cursor-pointer text-left text-xl font-semibold outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-red-400"
              >
                {candidate.name}
              </button>
            </h3>
            <span
              className={`shrink-0 rounded px-1.5 py-0.5 text-center font-mono text-xs font-semibold ${style.tag}`}
            >
              <span className="sr-only">Class of {candidate.year}</span>
              <span aria-hidden="true">{shortYear(candidate.year)}</span>
            </span>
          </div>
          <p className="mt-0.5 truncate font-mono text-xs text-gray-400">
            {candidate.email}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-1.5 text-sm leading-snug text-gray-400">
        <p>
          <span className="mr-2 font-mono text-xs uppercase text-gray-500">
            Major
          </span>
          <span className="text-white">{candidate.major.join(", ")}</span>
        </p>
        {candidate.minor.length > 0 && (
          <p>
            <span className="mr-2 font-mono text-xs uppercase text-gray-500">
              Minor
            </span>
            {candidate.minor.join(", ")}
          </p>
        )}
        <p>
          <span className="mr-2 font-mono text-xs uppercase text-gray-500">
            College
          </span>
          {candidate.college}
        </p>
      </div>

      <ul className="flex flex-1 flex-wrap content-start gap-1.5">
        {candidate.skills.slice(0, 3).map((skill) => (
          <li key={skill} className={skillTag}>
            {skill}
          </li>
        ))}
        {extra > 0 && (
          <li className="px-2 py-0.5 font-mono text-xs text-gray-400">
            +{extra}
          </li>
        )}
      </ul>

      <div className="flex flex-row items-center gap-3 border-t border-gray-800 pt-3">
        <button
          type="button"
          onClick={onResume}
          className={`relative z-10 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-gray-700 px-3 text-sm font-semibold text-white transition hover:border-red-500 hover:text-red-300 ${focusRing}`}
        >
          <FileText size={16} aria-hidden="true" /> Resume PDF
        </button>

        <div className="ml-auto">
          <CandidateLinks candidate={candidate} />
        </div>
      </div>
    </article>
  );
}
