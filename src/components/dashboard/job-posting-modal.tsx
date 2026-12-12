"use client";

import { useState } from "react";
import {
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardList,
  Loader2,
  MapPin,
  Sparkles,
  X,
} from "lucide-react";
import { ActionHint } from "@/components/action-hint";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { fetcher } from "@/lib/api";
import {
  APPLICATION_SOURCES,
  type ApplicationSource,
  type FitAssessment,
} from "@/lib/application-types";

interface JobAnalysis {
  company: string;
  position: string;
  location: string | null;
  workArrangement: string | null;
  employmentType: string | null;
  summary: string;
  keyRequirements: string[];
  sourceText?: string;
}

export interface CreatedApplication {
  id: string;
  company: string;
  position: string;
  status: string;
  createdAt: string;
  jobUrl: string | null;
  jobSummary: string | null;
  hasJobDescription?: boolean;
  fitAssessment?: FitAssessment | null;
  source?: ApplicationSource | null;
  nextAction?: string | null;
  followUpAt?: string | null;
}

export function JobPostingModal({
  onApplicationCreated,
}: {
  onApplicationCreated: (application: CreatedApplication) => void;
}) {
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [jobDocument, setJobDocument] = useState<File | null>(null);
  const [jobDocumentInputKey, setJobDocumentInputKey] = useState(0);
  const [jobUrl, setJobUrl] = useState("");
  const [source, setSource] = useState<ApplicationSource | "">("");
  const [nextAction, setNextAction] = useState("");
  const [followUpAt, setFollowUpAt] = useState("");
  const [analysis, setAnalysis] = useState<JobAnalysis | null>(null);
  const [company, setCompany] = useState("");
  const [position, setPosition] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function resetForm() {
    setDescription("");
    setJobDocument(null);
    setJobDocumentInputKey((key) => key + 1);
    setJobUrl("");
    setSource("");
    setNextAction("");
    setFollowUpAt("");
    setAnalysis(null);
    setCompany("");
    setPosition("");
    setError(null);
  }

  async function analyzePosting() {
    if (!jobDocument && description.trim().length < 80) {
      setError("Paste at least 80 characters or upload a job-posting document.");
      return;
    }
    setAnalyzing(true);
    setError(null);
    try {
      let result: JobAnalysis;
      if (jobDocument) {
        const formData = new FormData();
        formData.set("description", description);
        formData.set("job_document", jobDocument);
        result = await fetcher<JobAnalysis>("/applications/analyze-document", {
          method: "POST",
          body: formData,
        });
      } else {
        result = await fetcher<JobAnalysis>("/applications/analyze", {
          method: "POST",
          body: JSON.stringify({ description }),
        });
      }
      setAnalysis(result);
      setCompany(result.company);
      setPosition(result.position);
      setDescription(result.sourceText ?? description);
      setJobDocument(null);
      setJobDocumentInputKey((key) => key + 1);
    } catch (analysisError: unknown) {
      setError(
        analysisError instanceof Error
          ? analysisError.message
          : "Unable to analyze the job posting.",
      );
    } finally {
      setAnalyzing(false);
    }
  }

  async function saveApplication() {
    if (!analysis) return;
    setSaving(true);
    setError(null);
    try {
      const application = await fetcher<CreatedApplication>("/applications", {
        method: "POST",
        body: JSON.stringify({
          company,
          position,
          status: "SAVED",
          source: source || null,
          jobUrl: jobUrl.trim() || null,
          jobDescription: description,
          jobSummary: analysis.summary,
          jobAnalysis: {
            location: analysis.location,
            workArrangement: analysis.workArrangement,
            employmentType: analysis.employmentType,
            summary: analysis.summary,
            keyRequirements: analysis.keyRequirements,
          },
          nextAction: nextAction.trim() || null,
          followUpAt: followUpAt || null,
        }),
      });
      onApplicationCreated(application);
      setOpen(false);
      resetForm();
    } catch (saveError: unknown) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to save this job.",
      );
    } finally {
      setSaving(false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (analysis) {
      void saveApplication();
    } else {
      void analyzePosting();
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (nextOpen) resetForm();
      }}
    >
      <ActionHint label="Paste job-post text or upload a document to draft the company, role, and summary for you to review.">
        <DialogTrigger className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-blue-500/30 bg-blue-600/10 px-4 text-xs font-semibold text-blue-300 transition-colors hover:bg-blue-600/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400">
          <Sparkles className="h-4 w-4" />
          Analyze job post
        </DialogTrigger>
      </ActionHint>
      <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden rounded-2xl border-[#242736] bg-[#0d0e14] p-0 text-slate-100 shadow-2xl sm:max-w-xl">
        <DialogHeader className="shrink-0 border-b border-[var(--app-border)] px-6 py-5 pr-12">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/10 text-blue-300">
              <Sparkles className="size-5" />
            </span>
            <div className="space-y-1.5">
              <DialogTitle className="text-base font-semibold text-white">
                Analyze a job posting
              </DialogTitle>
              <DialogDescription className="text-xs leading-5 text-[var(--app-muted)]">
                Create a draft to review and edit. Nothing is submitted on your
                behalf.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit}>
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-6 py-5">
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="flex size-6 items-center justify-center rounded-full bg-blue-500/10 text-[11px] font-semibold text-blue-300">
                1
              </span>
              <h3 className="text-sm font-semibold text-slate-100">
                Job details
              </h3>
            </div>
            <div className="space-y-2">
              <label htmlFor="job-source" className="text-xs text-[var(--app-text)]">
                Where did you find this role?{" "}
                <span className="text-[var(--app-muted)]">(optional)</span>
              </label>
              <select
                id="job-source"
                value={source}
                onChange={(event) =>
                  setSource(event.target.value as ApplicationSource | "")
                }
                className="h-10 w-full rounded-lg border border-[var(--app-border)] bg-[var(--app-bg)] px-3 text-sm text-white outline-none focus-visible:border-blue-400"
              >
                <option value="">Not recorded</option>
                {APPLICATION_SOURCES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label htmlFor="job-url" className="text-xs text-[var(--app-text)]">
              Job link <span className="text-[var(--app-muted)]">(optional)</span>
            </label>
            <Input
              id="job-url"
              type="url"
              value={jobUrl}
              onChange={(event) => setJobUrl(event.target.value)}
              placeholder="https://company.com/careers/job"
              className="h-10 border-[var(--app-border)] bg-[var(--app-bg)] text-sm text-white placeholder:text-[var(--app-muted)]"
            />
            <p className="text-[11px] text-[var(--app-muted)]">
              The link is saved with your application. Paste or upload the job
              details below; this version does not scrape sites automatically.
            </p>
          </div>
          <div className="space-y-2">
            <label htmlFor="job-description" className="text-xs text-[var(--app-text)]">
              Job posting text
            </label>
            <Textarea
              id="job-description"
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                setAnalysis(null);
              }}
              required={!jobDocument}
              minLength={jobDocument ? 0 : 80}
              maxLength={20000}
              rows={8}
              placeholder="Paste the job description and requirements here..."
              className="min-h-36 resize-y border-[var(--app-border)] bg-[var(--app-bg)] text-sm text-white placeholder:text-[var(--app-muted)]"
            />
            <p className="flex justify-between text-[11px] text-[var(--app-muted)]">
              <span>
                {jobDocument
                  ? "You can combine pasted text with your document."
                  : description.length < 80
                  ? `${80 - description.length} more characters needed to analyze`
                  : "Ready to analyze"}
              </span>
              <span>{description.length.toLocaleString()} / 20,000</span>
            </p>
          </div>
          <div className="space-y-2">
            <label htmlFor="job-posting-document" className="text-xs text-[var(--app-text)]">
              Job posting document{" "}
              <span className="text-[var(--app-muted)]">(optional · PDF, DOCX, or TXT · up to 5 MB)</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                key={jobDocumentInputKey}
                id="job-posting-document"
                type="file"
                accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                onChange={(event) => {
                  setJobDocument(event.target.files?.[0] ?? null);
                  setAnalysis(null);
                  setError(null);
                }}
                className="block min-w-0 flex-1 text-xs text-[var(--app-text)] file:mr-3 file:rounded-md file:border-0 file:bg-blue-600 file:px-3 file:py-2 file:text-xs file:font-medium file:text-white hover:file:bg-blue-500"
              />
              {jobDocument && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Remove job posting document"
                  onClick={() => {
                    setJobDocument(null);
                    setAnalysis(null);
                    setJobDocumentInputKey((key) => key + 1);
                  }}
                  className="shrink-0 text-[var(--app-muted)] hover:bg-rose-500/10 hover:text-rose-300"
                >
                  <X className="size-4" />
                </Button>
              )}
            </div>
            <p className="text-[11px] text-[var(--app-muted)]">
              Text-based PDFs, Word documents, and UTF-8 text files are supported.
            </p>
          </div>
          </section>

          {analysis && (
            <section className="space-y-4 rounded-xl border border-[#252836] bg-[var(--app-surface)] p-4">
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-300">
                  <ClipboardList className="size-4" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-slate-100">
                    Review extracted details
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-[var(--app-muted)]">
                  Confirm the AI draft before saving it to your tracker.
                  </p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <label
                    htmlFor="analysis-company"
                    className="text-xs text-[var(--app-text)]"
                  >
                    Company
                  </label>
                  <Input
                    id="analysis-company"
                    value={company}
                    onChange={(event) => setCompany(event.target.value)}
                    required
                    maxLength={120}
                    className="h-10 border-[var(--app-border)] bg-[var(--app-bg)] text-sm text-white"
                  />
                </div>
                <div className="space-y-2">
                  <label
                    htmlFor="analysis-position"
                    className="text-xs text-[var(--app-text)]"
                  >
                    Job title
                  </label>
                  <Input
                    id="analysis-position"
                    value={position}
                    onChange={(event) => setPosition(event.target.value)}
                    required
                    maxLength={120}
                    className="h-10 border-[var(--app-border)] bg-[var(--app-bg)] text-sm text-white"
                  />
                </div>
              </div>
              <div className="space-y-2 rounded-lg border border-[#252836] bg-[var(--app-surface-raised)] p-3">
                <h4 className="flex items-center gap-2 text-xs font-semibold text-[var(--app-text)]">
                  <BriefcaseBusiness className="size-4 text-blue-300" />
                  Role overview
                </h4>
                <p className="text-xs leading-5 text-[var(--app-text)]">
                  {analysis.summary || "No summary was extracted."}
                </p>
                {(analysis.location ||
                  analysis.workArrangement ||
                  analysis.employmentType) && (
                  <p className="flex items-center gap-1.5 border-t border-[#252836] pt-2 text-[11px] text-[var(--app-muted)]">
                    {analysis.location && <MapPin className="size-3.5 shrink-0" />}
                    {[
                      analysis.location,
                      analysis.workArrangement,
                      analysis.employmentType,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                )}
              </div>
              {analysis.keyRequirements.length > 0 && (
                <div className="space-y-2 rounded-lg border border-[#252836] bg-[var(--app-surface-raised)] p-3">
                  <h4 className="flex items-center gap-2 text-xs font-semibold text-[var(--app-text)]">
                    <CheckCircle2 className="size-4 text-emerald-300" />
                    Key requirements
                  </h4>
                  <ul className="space-y-2 text-xs leading-5 text-[var(--app-muted)]">
                    {analysis.keyRequirements
                      .slice(0, 8)
                      .map((requirement, index) => (
                        <li key={`${index}-${requirement}`} className="flex gap-2">
                          <span className="mt-2 size-1 shrink-0 rounded-full bg-slate-600" />
                          <span>{requirement}</span>
                        </li>
                      ))}
                  </ul>
                </div>
              )}
              <div className="border-t border-[#252836] pt-4">
                <h4 className="mb-3 text-sm font-semibold text-slate-100">
                  Plan a next step
                </h4>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="job-next-action" className="text-xs text-[var(--app-text)]">
                    Next action <span className="text-[var(--app-muted)]">(optional)</span>
                  </label>
                  <Input
                    id="job-next-action"
                    value={nextAction}
                    onChange={(event) => setNextAction(event.target.value)}
                    maxLength={280}
                    placeholder="e.g. Tailor resume and apply"
                    className="h-10 border-[var(--app-border)] bg-[var(--app-bg)] text-sm text-white placeholder:text-[var(--app-muted)]"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="job-follow-up" className="text-xs text-[var(--app-text)]">
                    Reminder date <span className="text-[var(--app-muted)]">(optional)</span>
                  </label>
                  <Input
                    id="job-follow-up"
                    type="date"
                    value={followUpAt}
                    onChange={(event) => setFollowUpAt(event.target.value)}
                    className="h-10 border-[var(--app-border)] bg-[var(--app-bg)] text-sm text-white"
                  />
                </div>
              </div>
              </div>
            </section>
          )}

          {error && (
            <p role="alert" className="text-xs text-rose-400">
              {error}
            </p>
          )}
          </div>
          <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-[var(--app-border)] bg-[#0d0e14] px-6 py-4">
            <Button
              type="button"
              variant="ghost"
              className="text-[var(--app-text)] hover:bg-[var(--app-surface-raised)] hover:text-[var(--app-text)]"
              onClick={() => setOpen(false)}
              disabled={analyzing || saving}
            >
              Cancel
            </Button>
            {analysis && (
              <Button
                type="button"
                variant="outline"
                onClick={() => void analyzePosting()}
                disabled={analyzing || saving}
                className="border-[var(--app-border)] text-[var(--app-text)] hover:bg-[var(--app-surface-raised)]"
              >
                Re-analyze
              </Button>
            )}
            <Button
              type="submit"
              disabled={analyzing || saving}
              className="bg-blue-600 text-white hover:bg-blue-500"
            >
              {analyzing || saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {analyzing
                ? "Analyzing..."
                : saving
                  ? "Saving..."
                  : analysis
                    ? "Save as saved job"
                    : "Analyze posting"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
