import { ArrowRight } from "lucide-react";
import {
  SPONSOR_FORM_URL,
  eyebrow,
  focusRing,
  panel,
  primaryButton,
} from "../lib/constants";

const sponsors = [
  {
    name: "Jane Street",
    href: "https://www.janestreet.com",
    logo: "/sponsor-logos/janestreet.png",
    logoClass: "h-11",
  },
  {
    name: "Stevens Capital Management",
    href: "https://www.scm-lp.com",
    logo: "/sponsor-logos/scm.svg",
    logoClass: "h-9",
  },
];

export function Hero({ onSubmitResume }: { onSubmitResume: () => void }) {
  return (
    <section
      aria-labelledby="hero-title"
      className="grid gap-4 py-8 min-[1100px]:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]"
    >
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

      <aside
        aria-label="Principal sponsors"
        className={`${panel} flex flex-col justify-center gap-3 p-6 min-[700px]:px-8`}
      >
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-gray-400">
          Principal Sponsors
        </p>
        <p className="text-sm leading-6 text-gray-400">
          Their support funds ACSU workshops, mentorship, and career programming.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {sponsors.map((sponsor) => (
            <a
              key={sponsor.name}
              href={sponsor.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${sponsor.name} — principal sponsor`}
              className={`group relative isolate flex h-20 items-center justify-center overflow-hidden rounded-xl border border-gray-700 bg-gradient-to-b from-gray-900 to-black px-4 transition duration-200 hover:-translate-y-[3px] hover:border-red-500 hover:shadow-[0_12px_32px_rgba(220,38,38,0.3)] ${focusRing}`}
            >
              {/* Light sweep on hover or focus only. It resets instantly, so it never plays backwards. */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-[150%] -skew-x-[20deg] bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:translate-x-[450%] group-hover:transition-transform group-hover:duration-[1800ms] group-hover:ease-out group-focus-visible:translate-x-[450%] group-focus-visible:transition-transform group-focus-visible:duration-[1800ms] motion-reduce:hidden"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={sponsor.logo}
                alt=""
                className={`${sponsor.logoClass} w-auto max-w-full object-contain`}
              />
            </a>
          ))}
        </div>
        <a
          href={SPONSOR_FORM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex min-h-8 items-center gap-2 self-start text-sm font-medium text-red-400 hover:text-red-300 ${focusRing}`}
        >
          Become a sponsor <ArrowRight size={16} aria-hidden="true" />
        </a>
      </aside>
    </section>
  );
}

export function SponsorBand() {
  return (
    <section className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-gray-800 py-8 sm:flex-row sm:items-center">
      <p className="max-w-2xl text-base leading-6 text-gray-400">
        <strong className="text-white">Recruiting Cornell computing talent?</strong> Sponsors get
        access to the verified resume database, tech talks, and recruiting events.
      </p>
      <a
        href={SPONSOR_FORM_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`${primaryButton} shrink-0`}
      >
        Become a corporate sponsor
      </a>
    </section>
  );
}
