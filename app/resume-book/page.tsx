"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { getCandidates, usingSampleData } from "./lib/api";
import { SPONSOR_FORM_URL, primaryButton } from "./lib/constants";
import type { Candidate } from "./lib/types";
import { ProfileModal, ResumeModal } from "./components/candidate-modals";
import { Directory } from "./components/directory";
import { Hero } from "./components/hero";

function SponsorBand() {
  return (
    <section className="flex flex-col items-start justify-between gap-4 py-8 sm:flex-row sm:items-center">
      <p className="max-w-2xl text-base leading-6 text-gray-400">
        <strong className="text-white">
          Recruiting Cornell computing talent?
        </strong>{" "}
        Sponsors get access to the verified resume database, tech talks, and
        recruiting events.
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

export default function ResumeBookPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const router = useRouter();
  const [viewing, setViewing] = useState<{
    type: "profile" | "resume";
    candidate: Candidate;
  } | null>(null);

  const load = useCallback(
    () =>
      getCandidates().then(
        (list) => {
          setCandidates(list);
          setStatus("ready");
        },
        () => setStatus("error"),
      ),
    [],
  );

  useEffect(() => {
    load();
  }, [load]);

  return (
    <main className="min-h-screen bg-black pt-16 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Hero onSubmitResume={() => router.push("/resume-book/add-resume")} />
        <Directory
          candidates={candidates}
          status={status}
          sample={usingSampleData}
          onRetry={() => {
            setStatus("loading");
            load();
          }}
          onOpen={(candidate) => setViewing({ type: "profile", candidate })}
          onResume={(candidate) => setViewing({ type: "resume", candidate })}
        />
        <SponsorBand />
      </div>

      {viewing?.type === "profile" && (
        <ProfileModal
          candidate={viewing.candidate}
          onClose={() => setViewing(null)}
        />
      )}
      {viewing?.type === "resume" && (
        <ResumeModal
          candidate={viewing.candidate}
          onClose={() => setViewing(null)}
          onBack={() => setViewing({ ...viewing, type: "profile" })}
        />
      )}
    </main>
  );
}
