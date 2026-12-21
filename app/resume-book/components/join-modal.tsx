"use client";

import { Check, ShieldAlert, Upload, X } from "lucide-react";
import { useEffect, useState } from "react";
import { authMode, getSession, signIn, submitResume } from "../lib/api";
import {
  COLLEGES,
  JOIN_YEARS,
  MAJORS,
  MAX_SKILLS,
  MIN_SKILLS,
  eyebrow,
  focusRing,
  primaryButton,
  secondaryButton,
} from "../lib/constants";
import type { Session } from "../lib/types";
import {
  addSkills,
  checkResume,
  emptyForm,
  fieldLabels,
  validate,
  type FieldKey,
  type FormValues,
} from "../lib/validation";
import { CloseButton, Modal } from "./modal";
import { Select } from "./select";

const labelClass = "mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-gray-400";
const inputClass = (error?: string) =>
  `h-11 w-full rounded-lg border bg-black/50 px-3 text-sm text-white [color-scheme:dark] placeholder:text-gray-500 focus:border-red-400 ${focusRing} ${
    error ? "border-red-400" : "border-gray-700"
  }`;

function ErrorText({ id, children }: { id: string; children?: string }) {
  return children ? (
    <p id={id} className="mt-1 text-xs text-red-400">
      {children}
    </p>
  ) : null;
}

export function JoinModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState<FormValues>(emptyForm);
  const [skillInput, setSkillInput] = useState("");
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [tried, setTried] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState("");
  const [done, setDone] = useState(false);

  const verified = session !== null;
  const errors = validate(form);
  const missing = (Object.keys(errors) as FieldKey[])
    .filter((key) => errors[key])
    .map((key) => fieldLabels[key]);
  if (!verified) missing.unshift("NetID sign-in");
  const valid = missing.length === 0;

  const shown = (key: FieldKey) =>
    tried || touched[key] || (key === "file" && form.fileError) ? errors[key] : "";

  const set = (patch: Partial<FormValues>) => setForm((current) => ({ ...current, ...patch }));
  const touch = (key: FieldKey) => setTouched((current) => ({ ...current, [key]: true }));

  function verify(next: Session) {
    setSession(next);
    setForm((current) => ({
      ...current,
      name: next.name || current.name,
      email: next.email || current.email,
    }));
  }

  // Picks up an existing session, including on return from the SSO redirect.
  useEffect(() => {
    if (!open || verified) return;
    let cancelled = false;
    getSession()
      .then((existing) => {
        if (!cancelled && existing) verify(existing);
      })
      .catch(() => {
        if (!cancelled) setProblem("Couldn’t check your sign-in. Try signing in again.");
      });
    return () => {
      cancelled = true;
    };
  }, [open, verified]);

  async function handleSignIn() {
    setVerifying(true);
    setProblem("");
    try {
      const next = await signIn();
      if (next) {
        verify(next);
        setVerifying(false);
      }
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "Sign-in failed.");
      setVerifying(false);
    }
  }

  function commitSkill() {
    if (skillInput.trim()) setForm((f) => ({ ...f, skills: addSkills(f.skills, skillInput) }));
    setSkillInput("");
  }

  function pickFile(file?: File) {
    if (!file) return;
    const fileError = checkResume(file);
    set({ file: fileError ? null : file, fileError });
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (sending) return;
    if (!valid || !form.file) return setTried(true);
    setSending(true);
    setProblem("");
    try {
      await submitResume({
        name: form.name.trim(),
        email: form.email,
        year: form.year,
        major: form.major,
        college: form.college,
        skills: form.skills,
        resume: form.file,
        website: form.website,
        github: form.github,
        linkedin: form.linkedin,
        consent: form.consent,
      });
      setDone(true);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "Submission failed.");
    } finally {
      setSending(false);
    }
  }

  function close() {
    if (done) {
      setForm(emptyForm);
      setSkillInput("");
      setTouched({});
      setTried(false);
      setSession(null);
      setDone(false);
    }
    setProblem("");
    onClose();
  }

  if (!open) return null;

  const full = form.skills.length >= MAX_SKILLS;
  const skillError = form.skills.length < MIN_SKILLS && (tried || touched.skills) ? errors.skills : "";

  const textField = (
    key: "name" | "email" | "website" | "github" | "linkedin",
    label: React.ReactNode,
    props: React.InputHTMLAttributes<HTMLInputElement>,
  ) => (
    <div>
      <label htmlFor={`join-${key}`} className={labelClass}>
        {label}
      </label>
      <input
        id={`join-${key}`}
        value={form[key]}
        onChange={(e) => set({ [key]: e.target.value })}
        onBlur={() => touch(key)}
        aria-invalid={Boolean(shown(key))}
        aria-describedby={shown(key) ? `join-${key}-error` : undefined}
        {...props}
        className={`${inputClass(shown(key))} read-only:text-gray-400`}
      />
      <ErrorText id={`join-${key}-error`}>{shown(key)}</ErrorText>
    </div>
  );

  const selectField = (
    key: "year" | "major" | "college",
    label: string,
    placeholder: string,
    options: (string | number)[],
  ) => (
    <div>
      <label htmlFor={`join-${key}`} className={labelClass}>
        {label}
      </label>
      <Select
        id={`join-${key}`}
        value={form[key]}
        onChange={(e) => {
          set({ [key]: e.target.value });
          touch(key);
        }}
        onBlur={() => touch(key)}
        aria-invalid={Boolean(shown(key))}
        aria-describedby={shown(key) ? `join-${key}-error` : undefined}
        className={inputClass(shown(key))}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </Select>
      <ErrorText id={`join-${key}-error`}>{shown(key)}</ErrorText>
    </div>
  );

  const optional = (name: string) => (
    <>
      {name} <span className="font-normal">· Optional</span>
    </>
  );

  return (
    <Modal onClose={close} labelledBy="join-title" className="max-w-2xl">
      {done ? (
        <div className="flex flex-col items-center gap-3 px-8 py-14 text-center">
          <span
            aria-hidden="true"
            className="flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400 bg-emerald-400/10 text-emerald-400"
          >
            <Check size={24} />
          </span>
          <h2 id="join-title" className="text-2xl font-bold">
            You’re in the Resume Book
          </h2>
          <p className="max-w-sm text-sm leading-6 text-gray-400">
            Your profile will appear in the directory once ACSU verifies your enrollment.
          </p>
          {authMode === "mock" && (
            <p className="font-mono text-xs text-yellow-400">Mock submission: nothing was sent.</p>
          )}
          <button type="button" onClick={close} className={`${primaryButton} mt-3`}>
            Done
          </button>
        </div>
      ) : (
        <form noValidate onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex justify-between gap-4 px-5 pt-5 min-[700px]:px-7 min-[700px]:pt-7">
            <div>
              <p className={`${eyebrow} flex items-center gap-2`}>
                <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-red-600" />
                Cornell Undergraduate Portal
              </p>
              <h2 id="join-title" className="mb-1.5 mt-2 text-2xl font-bold leading-tight">
                Join the Cornell ACSU Resume Book
              </h2>
              <p className="text-sm text-gray-400">
                Shared with verified corporate partners including Jane Street and SCM.
              </p>
            </div>
            <CloseButton onClick={close} />
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-5 min-[700px]:px-7">
            <div
              role="status"
              className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-gray-800/60 px-3.5 py-3 ${
                verified ? "border-emerald-500/40" : "border-gray-700"
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    verified ? "bg-emerald-400/10 text-emerald-400" : "bg-red-600/15 text-red-400"
                  }`}
                >
                  {verified ? <Check size={18} /> : <ShieldAlert size={18} />}
                </span>
                <div>
                  <p className="text-sm font-semibold">
                    {verified ? "Verified Cornell student" : "Cornell NetID verification required"}
                  </p>
                  <p className="font-mono text-xs text-gray-400">
                    {session
                      ? `${session.netid} · Cornell University`
                      : authMode === "unavailable"
                        ? "Submissions are not open yet"
                        : "Sign in to unlock the form"}
                    {authMode === "mock" && " · mock sign-in (local only)"}
                  </p>
                </div>
              </div>
              {!verified &&
                (verifying ? (
                  <span className="font-mono text-sm text-gray-400">Verifying…</span>
                ) : (
                  <button
                    type="button"
                    onClick={handleSignIn}
                    disabled={authMode === "unavailable"}
                    className={`${primaryButton} disabled:cursor-not-allowed disabled:bg-gray-700 disabled:text-gray-400`}
                  >
                    Sign in with NetID
                  </button>
                ))}
            </div>

            <fieldset disabled={!verified || sending} className="flex min-w-0 flex-col gap-4 disabled:opacity-50">
              <div className="grid gap-3.5 min-[700px]:grid-cols-2">
                {textField("name", "Full name *", {
                  autoComplete: "name",
                  readOnly: Boolean(session?.name),
                })}
                {textField("email", "Cornell email *", {
                  type: "email",
                  autoComplete: "email",
                  placeholder: "netid@cornell.edu",
                  readOnly: Boolean(session?.email),
                })}
              </div>
              <div className="grid gap-3.5 min-[700px]:grid-cols-3">
                {selectField("year", "Grad year *", "Select year", JOIN_YEARS)}
                {selectField("major", "Major *", "Select major", MAJORS)}
                {selectField("college", "College *", "Select college", COLLEGES)}
              </div>

              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <label htmlFor="join-skills" className={labelClass}>
                    Skills (5–10) *
                  </label>
                  <span
                    aria-live="polite"
                    className={`font-mono text-xs ${form.skills.length >= MIN_SKILLS ? "text-emerald-400" : "text-gray-400"}`}
                  >
                    {form.skills.length} / {MAX_SKILLS} · min {MIN_SKILLS}
                  </span>
                </div>
                <div
                  className={`flex min-h-11 flex-wrap items-center gap-1.5 rounded-lg border bg-black/50 p-2 focus-within:border-red-400 ${
                    skillError ? "border-red-400" : "border-gray-700"
                  }`}
                >
                  {form.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 rounded-md border border-gray-700 bg-gray-800 py-0.5 pl-2.5 pr-1 font-mono text-xs"
                    >
                      {skill}
                      <button
                        type="button"
                        aria-label={`Remove ${skill}`}
                        onClick={() => set({ skills: form.skills.filter((s) => s !== skill) })}
                        className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded text-gray-400 hover:text-red-400 ${focusRing}`}
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                  <input
                    id="join-skills"
                    value={skillInput}
                    disabled={full}
                    placeholder={
                      full ? "Maximum reached" : form.skills.length ? "Add another…" : "Type a skill and press Enter"
                    }
                    aria-describedby="join-skills-hint"
                    onChange={(e) => {
                      const value = e.target.value;
                      if (!value.includes(",")) return setSkillInput(value);
                      set({ skills: addSkills(form.skills, value) });
                      setSkillInput("");
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        commitSkill();
                      } else if (e.key === "Backspace" && !skillInput && form.skills.length) {
                        set({ skills: form.skills.slice(0, -1) });
                      }
                    }}
                    onBlur={() => {
                      commitSkill();
                      touch("skills");
                    }}
                    className="h-7 min-w-40 flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-gray-500"
                  />
                </div>
                <p id="join-skills-hint" className={`mt-1 text-xs ${skillError ? "text-red-400" : "text-gray-500"}`}>
                  {full ? "Maximum of 10 skills reached" : skillError || "Press Enter or comma to add"}
                </p>
              </div>

              <div>
                <p className={labelClass}>Resume PDF (max 5 MB) *</p>
                <label
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (verified && !sending) pickFile(e.dataTransfer.files[0]);
                  }}
                  className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border border-dashed bg-black/50 p-5 text-center transition hover:border-red-400 focus-within:outline-2 focus-within:outline-red-400 ${
                    shown("file") ? "border-red-400" : form.file ? "border-emerald-400" : "border-gray-700"
                  }`}
                >
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    aria-label="Resume PDF"
                    aria-describedby={shown("file") ? "join-file-error" : undefined}
                    className="sr-only"
                    onChange={(e) => {
                      pickFile(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                  <Upload size={20} aria-hidden="true" className="text-gray-400" />
                  <span className="break-all text-sm font-semibold">
                    {form.file ? form.file.name : "Click to upload or drag & drop PDF"}
                  </span>
                  <span className="font-mono text-xs text-gray-400">
                    {form.file
                      ? `${Math.round(form.file.size / 1024)} KB · click to replace`
                      : "PDF only · 5 MB max · 1-page format recommended"}
                  </span>
                </label>
                <ErrorText id="join-file-error">{shown("file")}</ErrorText>
              </div>

              <div className="grid gap-3.5 min-[700px]:grid-cols-3">
                {textField("website", optional("Website"), { type: "url", placeholder: "https://" })}
                {textField("github", optional("GitHub"), { type: "url", placeholder: "https://" })}
                {textField("linkedin", optional("LinkedIn"), { type: "url", placeholder: "https://" })}
              </div>

              <div>
                <label className="flex cursor-pointer items-start gap-3 text-sm font-normal leading-6 text-gray-300">
                  <input
                    type="checkbox"
                    checked={form.consent}
                    onChange={(e) => {
                      set({ consent: e.target.checked });
                      touch("consent");
                    }}
                    aria-describedby={shown("consent") ? "join-consent-error" : undefined}
                    className="mt-0.5 h-[22px] w-[22px] shrink-0 accent-red-600"
                  />
                  <span>
                    I certify that I am currently an enrolled Cornell student and consent to sharing
                    my resume and profile information with verified ACSU sponsors and recruiters.
                  </span>
                </label>
                <ErrorText id="join-consent-error">{shown("consent")}</ErrorText>
              </div>
            </fieldset>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-800 px-5 py-4 min-[700px]:px-7">
            <p role="status" className="flex-[1_1_220px] text-xs leading-5 text-red-300">
              {problem || (tried && !valid ? `Still needed: ${missing.join(", ")}` : "")}
            </p>
            <div className="flex gap-2.5">
              <button type="button" onClick={close} className={secondaryButton}>
                Cancel
              </button>
              <button
                type="submit"
                aria-disabled={!valid || sending}
                className={`${primaryButton} aria-disabled:cursor-not-allowed aria-disabled:bg-gray-800 aria-disabled:text-gray-400`}
              >
                {sending ? "Submitting…" : "Submit resume"}
              </button>
            </div>
          </div>
        </form>
      )}
    </Modal>
  );
}
