import { eyebrow, panel, primaryButton } from "../lib/constants";

export function ResumeBookHero({ onSubmitResume }: { onSubmitResume: () => void }) {
  return (
    <div className={`${panel} flex flex-col justify-center gap-4 p-6 min-[700px]:px-8`}>
      <p className={`${eyebrow} flex items-center gap-2`}>
        <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-red-600" />
        Spring 2027
      </p>
      <h1 id="hero-title" className="text-4xl font-bold leading-tight sm:text-5xl">
        ACSU <span className="text-red-500">Resume Book</span>
      </h1>
      <p className="max-w-xl text-base text-gray-300">
        Discover verified Cornell undergraduates across Computer Science, Bowers CIS, and
        Engineering — built for recruiters hiring interns and full-time engineers.
      </p>
      <button type="button" onClick={onSubmitResume} className={`${primaryButton} sm:self-start`}>
        Submit your resume
      </button>
    </div>
  );
}
