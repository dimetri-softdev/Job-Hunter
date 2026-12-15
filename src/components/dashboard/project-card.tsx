"use client";

import React, { useState } from "react";
import type { FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { fetcher } from "@/lib/api";

export interface TaskItem {
  id: string;
  label: string;
  completed: boolean;
}

interface ProjectCardProps {
  id: string;
  title: string;
  description: string;
  level: "Beginner" | "Intermediate" | "Advanced" | string;
  tasks?: TaskItem[];
  onToggleTask: (taskId: string, currentCompleted: boolean) => void;
}

interface ProjectProof {
  proofUrl: string | null;
  proofNotes: string | null;
}

function ProjectProofEditor({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [proofUrl, setProofUrl] = useState("");
  const [proofNotes, setProofNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function toggleEditor() {
    if (open) {
      setOpen(false);
      return;
    }

    setOpen(true);
    setError(null);
    if (loaded) return;

    setLoading(true);
    try {
      const proof = await fetcher<ProjectProof>(`/projects/${projectId}/proof`);
      setProofUrl(proof.proofUrl ?? "");
      setProofNotes(proof.proofNotes ?? "");
      setLoaded(true);
      setSaved(Boolean(proof.proofUrl || proof.proofNotes));
    } catch (loadError: unknown) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load this project's proof.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function saveProof(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const proof = await fetcher<ProjectProof>(`/projects/${projectId}/proof`, {
        method: "PATCH",
        body: JSON.stringify({
          proofUrl: proofUrl.trim() || null,
          proofNotes: proofNotes.trim() || null,
        }),
      });
      setProofUrl(proof.proofUrl ?? "");
      setProofNotes(proof.proofNotes ?? "");
      setLoaded(true);
      setSaved(Boolean(proof.proofUrl || proof.proofNotes));
    } catch (saveError: unknown) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to save this project's proof.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="border-t border-[var(--app-border)] pt-3">
      <Button
        type="button"
        variant="ghost"
        onClick={() => void toggleEditor()}
        className="h-8 px-2 text-[11px] text-blue-300 hover:bg-blue-500/10 hover:text-blue-600 dark:hover:bg-[#1f212d] dark:hover:text-blue-200"
      >
        {saved ? "Edit portfolio proof" : "Record portfolio proof"}
      </Button>
      {open && (
        <div className="mt-3 space-y-3">
          {loading ? (
            <div className="flex items-center gap-2 text-xs text-[var(--app-muted)]">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading saved proof...
            </div>
          ) : (
            <>
              {proofUrl && (
                <a
                  href={proofUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="block truncate text-[11px] text-blue-300 hover:text-blue-200"
                >
                  View saved proof
                </a>
              )}
              <form className="space-y-3" onSubmit={saveProof}>
                <div className="space-y-1.5">
                  <label
                    htmlFor={`proof-url-${projectId}`}
                    className="text-[11px] text-[var(--app-muted)]"
                  >
                    Portfolio or demo URL
                  </label>
                  <Input
                    id={`proof-url-${projectId}`}
                    type="url"
                    maxLength={2048}
                    value={proofUrl}
                    onChange={(event) => setProofUrl(event.target.value)}
                    placeholder="https://..."
                    className="h-9 border-[var(--app-border)] bg-[var(--app-bg)] text-xs text-[var(--app-text)] placeholder:text-[var(--app-muted)]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor={`proof-notes-${projectId}`}
                    className="text-[11px] text-[var(--app-muted)]"
                  >
                    What this demonstrates
                  </label>
                  <Textarea
                    id={`proof-notes-${projectId}`}
                    maxLength={2000}
                    rows={2}
                    value={proofNotes}
                    onChange={(event) => setProofNotes(event.target.value)}
                    placeholder="Add a short note about what you built or learned"
                    className="resize-y border-[var(--app-border)] bg-[var(--app-bg)] text-xs text-[var(--app-text)] placeholder:text-[var(--app-muted)]"
                  />
                </div>
                {error && (
                  <p role="alert" className="text-xs text-rose-400">
                    {error}
                  </p>
                )}
                <Button
                  type="submit"
                  disabled={saving}
                  className="h-8 bg-blue-600 px-3 text-[11px] text-white hover:bg-blue-500"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {saving ? "Saving proof..." : "Save proof"}
                </Button>
              </form>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export function ProjectCard({
  id,
  title,
  description,
  level,
  tasks = [],
  onToggleTask,
}: ProjectCardProps) {
  const normalizedLevel = level.toUpperCase();
  const levelColor =
    normalizedLevel === "BEGINNER"
      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
      : normalizedLevel === "INTERMEDIATE"
        ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
        : "bg-purple-500/10 text-purple-400 border-purple-500/20";

  return (
    <div className="space-y-4 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-raised)] p-4 sm:p-6">
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h3 className="break-words text-base font-semibold text-[var(--app-text)]">{title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-[var(--app-muted)]">
            {description}
          </p>
        </div>
        <span
          className={`self-start rounded-md border px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider ${levelColor}`}
        >
          {level}
        </span>
      </div>

      <div className="space-y-2 pt-2">
        {tasks.length > 0 && (
          <p className="text-[11px] text-[var(--app-muted)]">
            Select a task to mark it complete and update your progress.
          </p>
        )}
        {tasks.map((task) => (
          <div
            key={task.id}
            className="flex min-w-0 items-start gap-2.5 rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] p-2.5 transition hover:border-blue-500/40 sm:items-center sm:gap-3 sm:p-3"
          >
            <button
              type="button"
              onClick={() => onToggleTask(task.id, task.completed)}
              aria-label={`${task.completed ? "Mark incomplete" : "Mark complete"}: ${task.label}`}
              aria-pressed={task.completed}
              className="flex min-w-0 flex-1 items-start gap-2.5 text-left focus:outline-none focus:ring-1 focus:ring-blue-500 sm:items-center sm:gap-3"
            >
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] transition ${
                  task.completed
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-[var(--app-border)] bg-transparent"
                }`}
              >
                {task.completed && "✓"}
              </span>
              <span
                className={`min-w-0 break-words text-xs leading-relaxed ${
                  task.completed
                    ? "line-through text-[var(--app-muted)]"
                    : "text-[var(--app-text)]"
                }`}
              >
                {task.label}
              </span>
            </button>
          </div>
        ))}
      </div>
      <ProjectProofEditor projectId={id} />
    </div>
  );
}
