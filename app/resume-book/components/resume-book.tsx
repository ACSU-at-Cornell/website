"use client";

import { useCallback, useEffect, useState } from "react";
import { getCandidates, usingSampleData } from "../lib/api";
import type { Candidate } from "../lib/types";
import { ProfileModal, ResumeModal } from "./candidate-modals";
import { Directory } from "./directory";
import { Hero, SponsorBand } from "./hero";
import { JoinModal } from "./join-modal";

export function ResumeBook() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [joinOpen, setJoinOpen] = useState(false);
  const [viewing, setViewing] = useState<{ type: "profile" | "resume"; candidate: Candidate } | null>(
    null,
  );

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

  // Reopen the join form when SSO sends the student back with ?join=1.
  useEffect(() => {
    const timer = setTimeout(() => {
      const url = new URL(window.location.href);
      if (url.searchParams.get("join") !== "1") return;
      url.searchParams.delete("join");
      window.history.replaceState(window.history.state, "", url);
      setJoinOpen(true);
    });
    return () => clearTimeout(timer);
  }, []);

  return (
    <main className="min-h-screen bg-black pt-16 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Hero onSubmitResume={() => setJoinOpen(true)} />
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

      <JoinModal open={joinOpen} onClose={() => setJoinOpen(false)} />
      {viewing?.type === "profile" && (
        <ProfileModal
          candidate={viewing.candidate}
          onClose={() => setViewing(null)}
          onResume={() => setViewing({ ...viewing, type: "resume" })}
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
