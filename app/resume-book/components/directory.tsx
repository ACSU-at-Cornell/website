"use client";

import { ChevronLeft, ChevronRight, Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import {
  COLLEGES,
  DEFAULT_SKILL_FILTERS,
  GRAD_YEARS,
  MAJORS,
  eyebrow,
  focusRing,
  panel,
  primaryButton,
} from "../lib/constants";
import type { Candidate } from "../lib/types";
import { CandidateCard } from "./candidate-card";
import { Select } from "./select";

const TOP_SKILL_COUNT = 8;

/** The most common skills across all candidates (case-insensitive), most popular first. */
function topSkills(candidates: Candidate[], limit: number) {
  const counts = new Map<string, { label: string; count: number }>();
  for (const candidate of candidates) {
    // A candidate counts once per skill, even if they typed it twice.
    for (const skill of new Set(candidate.skills.map((s) => s.trim()).filter(Boolean))) {
      const key = skill.toLowerCase();
      const entry = counts.get(key);
      if (entry) entry.count += 1;
      else counts.set(key, { label: skill, count: 1 });
    }
  }
  const popular = [...counts.values()]
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, limit)
    .map((entry) => entry.label);
  // Fill any empty spots with the defaults, so the row is never bare.
  for (const fallback of DEFAULT_SKILL_FILTERS) {
    if (popular.length >= limit) break;
    if (!popular.some((skill) => skill.toLowerCase() === fallback.toLowerCase())) popular.push(fallback);
  }
  return popular;
}

const PAGE_SIZE = { desktop: 9, tablet: 8, mobile: 6 };
type Breakpoint = keyof typeof PAGE_SIZE;

function subscribe(callback: () => void) {
  window.addEventListener("resize", callback);
  return () => window.removeEventListener("resize", callback);
}

function readBreakpoint(): Breakpoint {
  if (window.matchMedia("(min-width: 1100px)").matches) return "desktop";
  return window.matchMedia("(min-width: 700px)").matches ? "tablet" : "mobile";
}

const noFilters = { q: "", year: "all", major: "all", college: "all", skills: [] as string[] };

const control = `h-11 rounded-lg border border-gray-700 bg-gray-900 text-sm text-white [color-scheme:dark] ${focusRing}`;
const pageButton = `flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg border px-2 text-sm font-semibold text-white transition ${focusRing}`;
const idlePage = "border-gray-700 bg-gray-900 hover:border-red-500";

export function Directory({
  candidates,
  status,
  sample,
  onRetry,
  onOpen,
  onResume,
}: {
  candidates: Candidate[];
  status: "loading" | "ready" | "error";
  sample: boolean;
  onRetry: () => void;
  onOpen: (candidate: Candidate) => void;
  onResume: (candidate: Candidate) => void;
}) {
  const breakpoint = useSyncExternalStore(subscribe, readBreakpoint, (): Breakpoint => "desktop");
  const [filters, setFilters] = useState(noFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [lastBreakpoint, setLastBreakpoint] = useState(breakpoint);
  const sectionRef = useRef<HTMLElement>(null);

  if (breakpoint !== lastBreakpoint) {
    setLastBreakpoint(breakpoint);
    setPage(1);
  }

  function update(patch: Partial<typeof noFilters>) {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(1);
  }

  // Render the new page first, then bring the top of the directory into view.
  function goToPage(next: number) {
    flushSync(() => setPage(next));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    sectionRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }

  const popularSkills = useMemo(() => topSkills(candidates, TOP_SKILL_COUNT), [candidates]);

  const query = filters.q.toLowerCase().trim();
  const results = candidates.filter(
    (c) =>
      (!query ||
        [c.name, c.netid, ...c.major, ...c.minor, c.college, ...c.skills]
          .join(" ")
          .toLowerCase()
          .includes(query)) &&
      (filters.year === "all" || String(c.year) === filters.year) &&
      (filters.major === "all" || c.major.includes(filters.major)) &&
      (filters.college === "all" || c.college === filters.college) &&
      filters.skills.every((s) => c.skills.some((k) => k.toLowerCase() === s.toLowerCase())),
  );

  const size = PAGE_SIZE[breakpoint];
  const pages = Math.max(1, Math.ceil(results.length / size));
  const current = Math.min(page, pages);
  const start = (current - 1) * size;
  const visible = results.slice(start, start + size);

  const selectCount = [filters.year, filters.major, filters.college].filter((v) => v !== "all").length;
  const hasFilters = Boolean(query) || selectCount > 0 || filters.skills.length > 0;

  const selects = [
    { key: "year", label: "Graduation year", all: "Grad year: All", options: GRAD_YEARS.map((y) => [String(y), `Class of ${y}`]) },
    { key: "major", label: "Major", all: "Major: All", options: MAJORS.map((m) => [m, m]) },
    { key: "college", label: "College", all: "College: All", options: COLLEGES.map((c) => [c, c]) },
  ] as const;

  return (
    <section
      ref={sectionRef}
      id="directory"
      aria-labelledby="directory-title"
      className={`${panel} scroll-mt-20 overflow-hidden`}
    >
      <div className="flex flex-col gap-5 p-4 min-[700px]:p-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className={eyebrow}>Candidate Directory</p>
            <h2 id="directory-title" className="mt-1 text-2xl font-bold sm:text-3xl">
              Explore student profiles
            </h2>
            {sample && (
              <p className="mt-2 inline-block rounded-md border border-yellow-500/30 bg-yellow-500/10 px-2 py-1 font-mono text-xs text-yellow-400">
                Sample data · local development only
              </p>
            )}
          </div>
          <p aria-live="polite" className="font-mono text-sm text-gray-400">
            {status !== "ready"
              ? ""
              : results.length
                ? `Showing ${start + 1}–${start + visible.length} of ${results.length}`
                : "Showing 0 of 0"}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex gap-2.5">
            <div className="relative min-w-0 flex-1">
              <Search
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500"
              />
              <input
                type="search"
                aria-label="Search candidates"
                placeholder="Search by name, skill, or role"
                value={filters.q}
                onChange={(e) => update({ q: e.target.value })}
                className={`${control} w-full pl-10 pr-3`}
              />
            </div>
            <button
              type="button"
              aria-expanded={filtersOpen}
              aria-controls="directory-selects"
              onClick={() => setFiltersOpen((open) => !open)}
              className={`${control} inline-flex cursor-pointer items-center gap-2 px-4 font-medium min-[700px]:hidden`}
            >
              <SlidersHorizontal size={16} aria-hidden="true" />
              Filters{selectCount ? ` · ${selectCount}` : ""}
            </button>
          </div>

          <div
            id="directory-selects"
            className={`${filtersOpen ? "grid" : "hidden"} gap-2.5 min-[700px]:grid min-[700px]:grid-cols-3`}
          >
            {selects.map((select) => (
              <Select
                key={select.key}
                aria-label={select.label}
                value={filters[select.key]}
                onChange={(e) => update({ [select.key]: e.target.value })}
                className={control}
              >
                <option value="all">{select.all}</option>
                {select.options.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            ))}
          </div>

          <div role="group" aria-label="Filter by skill" className="flex flex-wrap items-center gap-2">
            {popularSkills.map((skill) => {
              const on = filters.skills.includes(skill);
              return (
                <button
                  key={skill}
                  type="button"
                  aria-pressed={on}
                  onClick={() =>
                    update({
                      skills: on
                        ? filters.skills.filter((s) => s !== skill)
                        : [...filters.skills, skill],
                    })
                  }
                  className={`min-h-11 cursor-pointer rounded-lg border px-3 font-mono text-xs transition min-[700px]:min-h-8 ${focusRing} ${
                    on
                      ? "border-red-500 bg-red-950/50 text-red-300"
                      : "border-gray-700 text-gray-400 hover:border-gray-600 hover:bg-gray-800/50 hover:text-white"
                  }`}
                >
                  {skill}
                </button>
              );
            })}
            {hasFilters && (
              <button
                type="button"
                onClick={() => update(noFilters)}
                className={`min-h-8 cursor-pointer px-2 text-sm font-medium text-red-400 underline hover:text-red-300 ${focusRing}`}
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="min-h-[420px] border-t border-gray-800 p-4 min-[700px]:p-7">
        {status === "loading" ? (
          <p role="status" className="py-40 text-center font-mono text-sm text-gray-400">
            Loading candidates…
          </p>
        ) : status === "error" ? (
          <EmptyState title="Couldn’t load candidates" body="Check your connection and try again.">
            <button type="button" onClick={onRetry} className={primaryButton}>
              Try again
            </button>
          </EmptyState>
        ) : candidates.length === 0 ? (
          <EmptyState title="No profiles yet" body="Student profiles will appear here soon." />
        ) : results.length === 0 ? (
          <EmptyState
            title="No candidates match"
            body="Try a different skill or clear a filter to see more Cornell students."
          >
            <button type="button" onClick={() => update(noFilters)} className={primaryButton}>
              Reset filters
            </button>
          </EmptyState>
        ) : (
          <ul className="grid grid-cols-1 gap-5 min-[700px]:grid-cols-2 min-[1100px]:grid-cols-3">
            {visible.map((candidate) => (
              <li key={candidate.netid} className="flex min-w-0">
                <CandidateCard
                  candidate={candidate}
                  onOpen={() => onOpen(candidate)}
                  onResume={() => onResume(candidate)}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      <nav
        aria-label="Pagination"
        className="flex flex-wrap items-center justify-center gap-2 border-t border-gray-800 p-5"
      >
        <button
          type="button"
          aria-label="Previous page"
          aria-disabled={current === 1}
          onClick={() => current > 1 && goToPage(current - 1)}
          className={`${pageButton} ${idlePage} aria-disabled:cursor-default aria-disabled:opacity-40`}
        >
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`Page ${n}`}
            aria-current={n === current ? "page" : undefined}
            onClick={() => n !== current && goToPage(n)}
            className={`${pageButton} ${n === current ? "border-red-600 bg-red-600" : idlePage}`}
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          aria-label="Next page"
          aria-disabled={current === pages}
          onClick={() => current < pages && goToPage(current + 1)}
          className={`${pageButton} ${idlePage} aria-disabled:cursor-default aria-disabled:opacity-40`}
        >
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </nav>
    </section>
  );
}

function EmptyState({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[360px] flex-col items-center justify-center gap-2.5 text-center">
      <span
        aria-hidden="true"
        className="flex h-14 w-14 items-center justify-center rounded-xl border border-gray-800 bg-gray-900 text-gray-500"
      >
        <Search size={24} />
      </span>
      <h3 className="text-xl font-semibold">{title}</h3>
      <p className="max-w-sm text-sm leading-6 text-gray-400">{body}</p>
      {children && <div className="mt-2">{children}</div>}
    </div>
  );
}
