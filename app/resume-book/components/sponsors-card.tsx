import { ArrowRight } from "lucide-react";
import { SPONSOR_FORM_URL, focusRing, panel } from "../lib/constants";
import sponsorData from "../../../data/sponsors.json";

const sponsors = sponsorData.sp27;

export function SponsorsCard() {
  return (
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
            className={`group relative isolate flex h-20 items-center justify-center overflow-hidden rounded-xl border border-gray-700 bg-gradient-to-b from-gray-900 to-black p-4 transition duration-200 hover:-translate-y-[3px] hover:border-red-500 hover:shadow-[0_12px_32px_rgba(220,38,38,0.3)] ${focusRing}`}
          >
            {/* Light sweep on hover or focus only. It resets instantly, so it never plays backwards. */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-[150%] -skew-x-[20deg] bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:translate-x-[450%] group-hover:transition-transform group-hover:duration-[1800ms] group-hover:ease-out group-focus-visible:translate-x-[450%] group-focus-visible:transition-transform group-focus-visible:duration-[1800ms] motion-reduce:hidden"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={sponsor.logo}
              alt={sponsor.name}
              className="h-full w-full object-contain"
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
  );
}
