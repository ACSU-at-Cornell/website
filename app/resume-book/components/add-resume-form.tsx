"use client";

import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Upload,
  X,
} from "lucide-react";
import Link from "next/link";
import { onAuthStateChanged, type User } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Checkbox } from "@/app/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/app/components/ui/combobox";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { getFirebaseAuth, isCornellGoogleUser } from "@/lib/firebase-client";
import { cn } from "@/app/lib/utils";
import { apiMode, submitResume } from "../lib/api";
import {
  COLLEGES,
  GRAD_YEARS,
  MAJORS,
  MAX_MINORS,
  MAX_SKILLS,
  MIN_SKILLS,
} from "../lib/constants";
import {
  addSkills,
  checkResume,
  emptyForm,
  fieldLabels,
  validate,
  type FieldKey,
  type FormValues,
} from "../lib/validation";

const STEPS = ["Sign in", "Your details", "Preview"];
const STEP_INFO = [
  "Sign in with your Cornell account, then continue to the form.",
  "Tell sponsors about yourself and upload your resume.",
  "Check that everything looks right, then submit. This is what ACSU sponsors will see.",
];

function ErrorText({ id, children }: { id: string; children?: string }) {
  return children ? (
    <p id={id} className="mt-1 text-xs text-destructive-foreground">
      {children}
    </p>
  ) : null;
}

function Stepper({ step }: { step: number }) {
  return (
    <ol className="flex" aria-label="Progress">
      {STEPS.map((label, i) => {
        const n = i + 1;
        return (
          <li
            key={label}
            className="relative flex flex-1 flex-col items-center gap-2"
            aria-current={n === step ? "step" : undefined}
          >
            {n < STEPS.length && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute left-1/2 top-3.5 h-0.5 w-full -translate-y-1/2",
                  n < step ? "bg-red-600" : "bg-gray-700",
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 flex size-7 items-center justify-center rounded-full border-2 bg-black text-xs font-semibold",
                n < step && "border-red-600 bg-red-600 text-white",
                n === step && "border-red-600 text-white",
                n > step && "border-gray-700 text-gray-400",
              )}
            >
              {n < step ? <Check className="size-4" /> : n}
            </span>
            <span
              className={cn(
                "text-xs",
                n === step ? "text-white" : "text-gray-400",
              )}
            >
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function TagInput({
  id,
  label,
  value,
  onChange,
  max,
  placeholder,
  hint,
}: {
  id: string;
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  max: number;
  placeholder: string;
  hint: string;
}) {
  const [text, setText] = useState("");
  const full = value.length >= max;

  function add(input: string) {
    const next = [...value];
    for (const raw of input.split(",")) {
      const tag = raw.trim();
      if (
        tag &&
        next.length < max &&
        !next.some((t) => t.toLowerCase() === tag.toLowerCase())
      )
        next.push(tag);
    }
    if (next.length !== value.length) onChange(next);
  }

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-lg border border-input p-1.5 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-md border bg-muted py-0.5 pl-2.5 pr-1 font-mono text-xs"
          >
            {tag}
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              onClick={() => onChange(value.filter((t) => t !== tag))}
              className="flex size-5 cursor-pointer items-center justify-center rounded text-muted-foreground hover:text-primary"
            >
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={text}
          disabled={full}
          placeholder={
            full
              ? "Maximum reached"
              : value.length
                ? "Add another…"
                : placeholder
          }
          aria-describedby={`${id}-hint`}
          onChange={(e) => {
            const next = e.target.value;
            if (!next.includes(",")) return setText(next);
            add(next);
            setText("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(text);
              setText("");
            } else if (e.key === "Backspace" && !text && value.length) {
              onChange(value.slice(0, -1));
            }
          }}
          onBlur={() => {
            add(text);
            setText("");
          }}
          className="h-6 min-w-40 flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>
      <p id={`${id}-hint`} className="text-xs text-muted-foreground">
        {full ? `Maximum of ${max} reached` : hint}
      </p>
    </div>
  );
}

function MultiSelect({
  id,
  label,
  items,
  value,
  onChange,
  onTouch,
  placeholder,
  error,
}: {
  id: string;
  label: string;
  items: string[];
  value: string[];
  onChange: (value: string[]) => void;
  onTouch?: () => void;
  placeholder: string;
  error?: string;
}) {
  const anchor = useComboboxAnchor();
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Combobox
        multiple
        items={items}
        value={value}
        onValueChange={(next: string[]) => {
          onChange(next);
          onTouch?.();
        }}
      >
        <ComboboxChips ref={anchor} aria-invalid={Boolean(error)}>
          <ComboboxValue>
            {(values: string[]) => (
              <>
                {values.map((item) => (
                  <ComboboxChip key={item}>{item}</ComboboxChip>
                ))}
                <ComboboxChipsInput
                  id={id}
                  placeholder={values.length ? "Add another…" : placeholder}
                />
              </>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent anchor={anchor} className="bg-black">
          <ComboboxEmpty>No results found.</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <ErrorText id={`${id}-error`}>{error}</ErrorText>
    </div>
  );
}

export function AddResumeForm() {
  const router = useRouter();
  const [form, setForm] = useState<FormValues>(emptyForm);
  const [skillInput, setSkillInput] = useState("");
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>(
    {},
  );
  const [tried, setTried] = useState(false);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState("");
  const [done, setDone] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [fileUrl, setFileUrl] = useState("");
  const [user, setUser] = useState<User | null>(null);

  // Know whether the student is signed in (Cornell Google account) and prefill their details.
  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    return onAuthStateChanged(auth, (current) => {
      const cornell = current && isCornellGoogleUser(current) ? current : null;
      setUser(cornell);
      if (cornell) {
        // The email always comes from the verified account, never from typing.
        setForm((f) => ({
          ...f,
          name: f.name || cornell.displayName?.trim() || "",
          email: cornell.email || "",
        }));
      } else {
        // Signed out (or signed in with a non-Cornell account): back to the sign-in step.
        setStep(1);
      }
    });
  }, []);

  const errors = validate(form);
  const missing = (Object.keys(errors) as FieldKey[])
    .filter((key) => errors[key])
    .map((key) => fieldLabels[key]);
  const valid = missing.length === 0;

  const shown = (key: FieldKey) =>
    tried || touched[key] || (key === "file" && form.fileError)
      ? errors[key]
      : "";

  const set = (patch: Partial<FormValues>) =>
    setForm((current) => ({ ...current, ...patch }));
  const touch = (key: FieldKey) =>
    setTouched((current) => ({ ...current, [key]: true }));

  // Local link to the chosen PDF so the preview can open it in a new tab. Nothing is uploaded.
  useEffect(() => {
    if (step !== 3 || !form.file) return;
    const url = URL.createObjectURL(form.file);
    setFileUrl(url);
    return () => {
      URL.revokeObjectURL(url);
      setFileUrl("");
    };
  }, [step, form.file]);

  function commitSkill() {
    if (skillInput.trim())
      setForm((f) => ({ ...f, skills: addSkills(f.skills, skillInput) }));
    setSkillInput("");
  }

  function pickFile(file?: File) {
    if (!file) return;
    const fileError = checkResume(file);
    set({ file: fileError ? null : file, fileError });
  }

  async function handleSubmit() {
    if (sending) return;
    if (!user) {
      setStep(1);
      return;
    }
    if (!valid || !form.file) return setTried(true);
    setSending(true);
    setProblem("");
    try {
      await submitResume({
        name: form.name.trim(),
        email: user.email ?? form.email,
        year: form.year,
        major: form.majors,
        minor: form.minors,
        consent: form.consent,
        college: form.college,
        skills: form.skills,
        resume: form.file,
        website: form.website,
        github: form.github,
        linkedin: form.linkedin,
      });
      setDone(true);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "Submission failed.");
    } finally {
      setSending(false);
    }
  }

  function close() {
    router.push("/resume-book");
  }

  const full = form.skills.length >= MAX_SKILLS;
  const skillError =
    form.skills.length < MIN_SKILLS && (tried || touched.skills)
      ? errors.skills
      : "";
  // Consent is agreed on the preview step, so it must not block step 2.
  const detailsValid = (Object.keys(errors) as FieldKey[]).every(
    (key) => key === "consent" || !errors[key],
  );

  function next() {
    if (!user) return; // sign-in is required before any step
    if (step === 2) {
      setTried(true);
      if (!detailsValid) return;
      setTried(false);
    }
    setStep((step + 1) as 2 | 3);
  }

  const textField = (
    key: "name" | "email" | "website" | "github" | "linkedin",
    label: string,
    props: React.ComponentProps<"input">,
  ) => (
    <div className="space-y-1.5">
      <Label htmlFor={`add-${key}`}>{label}</Label>
      <Input
        id={`add-${key}`}
        value={form[key]}
        onChange={(e) => set({ [key]: e.target.value })}
        onBlur={() => touch(key)}
        aria-invalid={Boolean(shown(key))}
        aria-describedby={shown(key) ? `add-${key}-error` : undefined}
        {...props}
      />
      <ErrorText id={`add-${key}-error`}>{shown(key)}</ErrorText>
    </div>
  );

  const selectField = (
    key: "year" | "college",
    label: string,
    placeholder: string,
    options: (string | number)[],
  ) => (
    <div className="space-y-1.5">
      <Label htmlFor={`add-${key}`}>{label}</Label>
      <Select
        value={form[key] || null}
        onValueChange={(value) => {
          set({ [key]: String(value ?? "") });
          touch(key);
        }}
      >
        <SelectTrigger
          id={`add-${key}`}
          className="w-full"
          aria-invalid={Boolean(shown(key))}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent className="bg-black">
          {options.map((option) => (
            <SelectItem key={option} value={String(option)}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <ErrorText id={`add-${key}-error`}>{shown(key)}</ErrorText>
    </div>
  );

  return (
    <main className="min-h-screen bg-black px-4 pb-16 pt-28 text-white">
      <div className="mx-auto max-w-3xl">
        {done ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border bg-card px-8 py-14 text-center">
            <span
              aria-hidden="true"
              className="flex size-14 items-center justify-center rounded-full border border-emerald-400 bg-emerald-400/10 text-emerald-400"
            >
              <Check size={24} />
            </span>
            <h1 className="text-2xl font-bold">You’re in the Resume Book</h1>
            <p className="max-w-sm text-sm text-muted-foreground">
              Your profile will appear in the directory once ACSU verifies your
              enrollment.
            </p>
            {apiMode === "mock" && (
              <p className="font-mono text-xs text-yellow-400">
                Mock submission: nothing was sent.
              </p>
            )}
            <Button
              nativeButton={false}
              render={<Link href="/resume-book" />}
              className="mt-3"
            >
              Back to Resume Book
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div>
              <h1 className="mb-6 text-3xl font-bold">Add your resume</h1>
              <Stepper step={step} />
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{STEPS[step - 1]}</CardTitle>
                <CardDescription>{STEP_INFO[step - 1]}</CardDescription>
              </CardHeader>
              <CardContent>
                {step === 1 && (
                  <div className="flex flex-col items-start gap-4 rounded-xl border p-5">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className={cn(
                          "flex size-9 items-center justify-center rounded-lg",
                          user
                            ? "bg-emerald-400/10 text-emerald-400"
                            : "bg-primary/15 text-primary",
                        )}
                      >
                        {user ? <Check size={18} /> : <ShieldAlert size={18} />}
                      </span>
                      <div>
                        <p className="text-sm font-semibold">
                          {user
                            ? "You’re signed in"
                            : "Sign in to add your resume"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {user
                            ? user.email
                            : "Use your Cornell Google account."}
                        </p>
                      </div>
                    </div>
                    {!user && (
                      <Button
                        nativeButton={false}
                        render={
                          <Link href="/sign-in?returnTo=/resume-book/add-resume" />
                        }
                      >
                        Go to sign in
                      </Button>
                    )}
                  </div>
                )}

                {step === 2 && (
                  <fieldset
                    disabled={sending}
                    className="flex min-w-0 flex-col gap-4"
                  >
                    <div className="grid gap-4 sm:grid-cols-2">
                      {textField("name", "Full name *", {
                        autoComplete: "name",
                      })}
                      {textField("email", "Cornell email *", {
                        type: "email",
                        autoComplete: "email",
                        placeholder: "netid@cornell.edu",
                        disabled: true, // greyed out: taken from your signed-in Cornell account
                      })}
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {selectField(
                        "year",
                        "Grad year *",
                        "Select year",
                        GRAD_YEARS,
                      )}
                      {selectField(
                        "college",
                        "College *",
                        "Select college",
                        COLLEGES,
                      )}
                    </div>

                    <MultiSelect
                      id="add-majors"
                      label="Major(s) *"
                      items={MAJORS}
                      value={form.majors}
                      onChange={(majors) => set({ majors })}
                      onTouch={() => touch("majors")}
                      placeholder="Search majors"
                      error={shown("majors")}
                    />

                    <TagInput
                      id="add-minors"
                      label="Minor(s) (optional)"
                      value={form.minors}
                      onChange={(minors) => set({ minors })}
                      max={MAX_MINORS}
                      placeholder="Type a minor and press Enter"
                      hint="Press Enter or comma to add"
                    />

                    <div className="space-y-1.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <Label htmlFor="add-skills">Skills (3–10) *</Label>
                        <span
                          aria-live="polite"
                          className={cn(
                            "font-mono text-xs",
                            form.skills.length >= MIN_SKILLS
                              ? "text-emerald-400"
                              : "text-muted-foreground",
                          )}
                        >
                          {form.skills.length} / {MAX_SKILLS} · min {MIN_SKILLS}
                        </span>
                      </div>
                      <div
                        className={cn(
                          "flex min-h-9 flex-wrap items-center gap-1.5 rounded-lg border border-input p-1.5 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
                          skillError && "border-destructive",
                        )}
                      >
                        {form.skills.map((skill) => (
                          <span
                            key={skill}
                            className="inline-flex items-center gap-1 rounded-md border bg-muted py-0.5 pl-2.5 pr-1 font-mono text-xs"
                          >
                            {skill}
                            <button
                              type="button"
                              aria-label={`Remove ${skill}`}
                              onClick={() =>
                                set({
                                  skills: form.skills.filter(
                                    (s) => s !== skill,
                                  ),
                                })
                              }
                              className="flex size-5 cursor-pointer items-center justify-center rounded text-muted-foreground hover:text-primary"
                            >
                              <X size={12} />
                            </button>
                          </span>
                        ))}
                        <input
                          id="add-skills"
                          value={skillInput}
                          disabled={full}
                          placeholder={
                            full
                              ? "Maximum reached"
                              : form.skills.length
                                ? "Add another…"
                                : "Type a skill and press Enter"
                          }
                          aria-describedby="add-skills-hint"
                          onChange={(e) => {
                            const value = e.target.value;
                            if (!value.includes(","))
                              return setSkillInput(value);
                            set({ skills: addSkills(form.skills, value) });
                            setSkillInput("");
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              commitSkill();
                            } else if (
                              e.key === "Backspace" &&
                              !skillInput &&
                              form.skills.length
                            ) {
                              set({ skills: form.skills.slice(0, -1) });
                            }
                          }}
                          onBlur={() => {
                            commitSkill();
                            touch("skills");
                          }}
                          className="h-6 min-w-40 flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-muted-foreground"
                        />
                      </div>
                      <p
                        id="add-skills-hint"
                        className={cn(
                          "text-xs",
                          skillError
                            ? "text-destructive-foreground"
                            : "text-muted-foreground",
                        )}
                      >
                        {full
                          ? "Maximum of 10 skills reached"
                          : skillError || "Press Enter or comma to add"}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="add-file">
                        Resume PDF (max 700 KB) *
                      </Label>
                      <label
                        htmlFor="add-file"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (!sending) pickFile(e.dataTransfer.files[0]);
                        }}
                        className={cn(
                          "flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border border-dashed p-5 text-center transition",
                          shown("file")
                            ? "border-destructive"
                            : form.file
                              ? "border-emerald-400 hover:border-emerald-300"
                              : "hover:border-red-400 focus-within:border-red-400",
                        )}
                      >
                        <input
                          id="add-file"
                          type="file"
                          accept="application/pdf,.pdf"
                          aria-describedby={
                            shown("file") ? "add-file-error" : undefined
                          }
                          className="sr-only"
                          onChange={(e) => {
                            pickFile(e.target.files?.[0]);
                            e.target.value = "";
                          }}
                        />
                        <Upload
                          size={20}
                          aria-hidden="true"
                          className="text-muted-foreground"
                        />
                        <span className="break-all text-sm font-semibold">
                          {form.file
                            ? form.file.name
                            : "Click to upload or drag & drop PDF"}
                        </span>
                        <span className="font-mono text-xs text-muted-foreground">
                          {form.file
                            ? `${Math.round(form.file.size / 1024)} KB · click to replace`
                            : "PDF only · 700 KB max · 1-page format recommended"}
                        </span>
                      </label>
                      <ErrorText id="add-file-error">{shown("file")}</ErrorText>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      {textField("website", "Website (optional)", {
                        type: "url",
                        placeholder: "https://",
                      })}
                      {textField("github", "GitHub (optional)", {
                        type: "url",
                        placeholder: "https://",
                      })}
                      {textField("linkedin", "LinkedIn (optional)", {
                        type: "url",
                        placeholder: "https://",
                      })}
                    </div>
                  </fieldset>
                )}

                {step === 3 && (
                  <div className="flex flex-col gap-6">
                    <dl className="grid gap-x-6 gap-y-5 text-sm sm:grid-cols-2">
                      {(
                        [
                          ["Name", form.name],
                          ["Email", form.email],
                          ["Graduation", form.year],
                          ["College", form.college],
                          ["Major(s)", form.majors.join(", ")],
                          ["Minor(s)", form.minors.join(", ")],
                          ["Website", form.website],
                          ["GitHub", form.github],
                          ["LinkedIn", form.linkedin],
                          ["Resume", form.file?.name ?? ""],
                        ] as const
                      )
                        .filter(([, value]) => value)
                        .map(([label, value]) => (
                          <div key={label} className="min-w-0">
                            <dt className="text-xs text-muted-foreground">
                              {label}
                            </dt>
                            <dd className="mt-1 break-words font-medium">
                              {label === "Resume" && fileUrl ? (
                                <a
                                  href={fileUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 break-all text-red-400 underline-offset-4 hover:text-red-300 hover:underline"
                                >
                                  {value}
                                  <ArrowUpRight
                                    size={14}
                                    aria-hidden="true"
                                    className="shrink-0"
                                  />
                                </a>
                              ) : (
                                value
                              )}
                            </dd>
                          </div>
                        ))}
                    </dl>
                    <div>
                      <p className="text-xs text-muted-foreground">Skills</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {form.skills.map((skill) => (
                          <Badge key={skill} variant="secondary">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="flex items-start gap-3">
                        <Checkbox
                          id="add-consent"
                          checked={form.consent}
                          onCheckedChange={(checked) => {
                            set({ consent: checked === true });
                            touch("consent");
                          }}
                          aria-describedby={
                            shown("consent") ? "add-consent-error" : undefined
                          }
                          className="mt-1"
                        />
                        <Label
                          htmlFor="add-consent"
                          className="text-sm font-normal leading-6"
                        >
                          I certify that I am currently an enrolled Cornell
                          student and consent to sharing my resume and profile
                          information with verified ACSU sponsors and
                          recruiters.
                        </Label>
                      </div>
                      <ErrorText id="add-consent-error">
                        {shown("consent")}
                      </ErrorText>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="flex flex-col gap-3">
              <p
                role="status"
                className="text-xs leading-5 text-destructive-foreground sm:max-w-[50%]"
              >
                {problem}
              </p>
              <div className="flex items-center justify-between gap-2">
                {step > 1 ? (
                  <Button
                    variant="outline"
                    onClick={() => setStep((step - 1) as 1 | 2)}
                    disabled={sending}
                  >
                    <ChevronLeft aria-hidden="true" /> Back
                  </Button>
                ) : (
                  <Button variant="outline" onClick={close}>
                      Cancel
                  </Button>
                )}
                {step < 3 ? (
                  <Button onClick={next} disabled={!user}>
                    {step === 1 ? "Continue" : "Preview"}
                    <ChevronRight aria-hidden="true" />
                  </Button>
                ) : (
                  <Button onClick={handleSubmit} disabled={sending}>
                    {sending ? "Submitting…" : "Submit resume"}
                    <ChevronRight aria-hidden="true" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
