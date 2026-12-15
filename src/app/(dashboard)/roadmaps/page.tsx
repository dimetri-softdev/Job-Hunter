"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Sparkles, Trash2 } from "lucide-react";
import { fetcher } from "@/lib/api";
import { GeneratorModal } from "@/components/dashboard/generator-modal";
import { DashboardPageHeader } from "@/components/dashboard/page-header";

interface Task {
  id: string;
  completed: boolean;
}

interface ProjectTrack {
  tasks: (Task & { label: string })[];
}

interface Roadmap {
  id: string;
  title: string;
  readinessScore: number;
  createdAt: string;
  projects: ProjectTrack[];
}

export default function RoadmapsPage() {
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [continuingId, setContinuingId] = useState<string | null>(null);
  const [continuationMessage, setContinuationMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function getRoadmaps() {
      try {
        const data = await fetcher<Roadmap[]>("/roadmaps");
        setRoadmaps(Array.isArray(data) ? data : []);
      } catch (err: unknown) {
        console.error("Failed to load roadmaps:", err);
        setError(
          err instanceof Error ? err.message : "Unable to load roadmaps.",
        );
      } finally {
        setLoading(false);
      }
    }
    getRoadmaps();
  }, []);

  useEffect(() => {
    if (loading || !window.location.hash) return;
    const roadmapId = decodeURIComponent(window.location.hash.slice(1));
    document.getElementById(roadmapId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, [loading, roadmaps]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-[var(--app-muted)] gap-2">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span>Fetching career roadmaps...</span>
      </div>
    );
  }

  const handleRoadmapGenerated = (roadmap: Roadmap) => {
    setRoadmaps((currentRoadmaps) => [roadmap, ...currentRoadmaps]);
  };

  async function handleContinueRoadmap(roadmap: Roadmap) {
    setContinuingId(roadmap.id);
    setContinuationMessage(null);
    setError(null);
    try {
      const continued = await fetcher<Roadmap>(
        `/roadmaps/${encodeURIComponent(roadmap.id)}/continue`,
        { method: "POST" },
      );
      setRoadmaps((current) =>
        current.map((item) => (item.id === continued.id ? continued : item)),
      );
      setFilter("all");
      setContinuationMessage(
        continued.readinessScore > roadmap.readinessScore
          ? `Next stage added. Readiness improved from ${roadmap.readinessScore} to ${continued.readinessScore}.`
          : "Next stage added. Your readiness score is at its maximum.",
      );
    } catch (continuationError: unknown) {
      setError(
        continuationError instanceof Error
          ? continuationError.message
          : "Unable to generate the next roadmap stage.",
      );
    } finally {
      setContinuingId(null);
    }
  }

  async function handleDeleteRoadmap(roadmap: Roadmap) {
    const confirmed = window.confirm(
      `Delete "${roadmap.title}"? Its projects and tasks will also be permanently deleted. Any linked application will remain.`,
    );
    if (!confirmed) return;

    setDeletingId(roadmap.id);
    setError(null);
    try {
      await fetcher<{ id: string; deleted: boolean }>(
        `/roadmaps/${encodeURIComponent(roadmap.id)}`,
        { method: "DELETE" },
      );
      setRoadmaps((current) =>
        current.filter((item) => item.id !== roadmap.id),
      );
    } catch (deleteError: unknown) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to delete this roadmap.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="w-full space-y-6">
      <DashboardPageHeader
        title="Career Roadmaps"
        description="Manage your tailored AI pathways, track role readiness, and delete generated plans you no longer need."
      >
        <GeneratorModal
          buttonLabel="Create learning roadmap"
          onRoadmapGenerated={handleRoadmapGenerated}
        />
      </DashboardPageHeader>

      <div className="flex flex-wrap items-center gap-2">
        {["all", "active", "completed"].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`min-h-10 px-3.5 py-2 rounded-lg text-xs font-medium capitalize transition-all ${
              filter === tab
                ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                : "text-[var(--app-muted)] hover:bg-[var(--app-surface-raised)]"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {roadmaps
          .filter((roadmap) => {
            if (filter === "all") return true;
            const tasks = roadmap.projects.flatMap((project) => project.tasks);
            const completed = tasks.filter((task) => task.completed).length;
            const isCompleted = tasks.length > 0 && completed === tasks.length;
            return filter === "completed" ? isCompleted : !isCompleted;
          })
          .map((item) => {
            const tasks = item.projects.flatMap((project) => project.tasks);
            const completedTasks = tasks.filter(
              (task) => task.completed,
            ).length;
            const progress = tasks.length
              ? Math.round((completedTasks / tasks.length) * 100)
              : 0;
            const isCompleted = tasks.length > 0 && completedTasks === tasks.length;

            return (
              <div
                key={item.id}
                id={`roadmap-${item.id}`}
                className="min-w-0 scroll-mt-6 bg-[var(--app-surface-raised)] border border-[var(--app-border)] rounded-2xl p-4 sm:p-5 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="max-w-full break-words text-[10px] font-mono px-2 py-1 rounded-full border border-[var(--app-border)] bg-[var(--app-surface)] text-[var(--app-muted)]">
                      {item.title.startsWith("Proof Sprint:")
                        ? "Proof sprint · not scored"
                        : `Score ${item.readinessScore}`}
                    </span>
                  </div>

                  <div>
                    <h3 className="break-words font-semibold text-[var(--app-text)] text-sm">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-[var(--app-muted)] font-mono mt-1">
                      Created {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-[var(--app-border)]">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[var(--app-muted)] text-[11px] font-mono">
                      {completedTasks}/{tasks.length} tasks completed
                    </span>
                    <span className="text-blue-400 font-bold font-mono">
                      {progress}%
                    </span>
                  </div>

                  <div className="w-full bg-[var(--app-border)] h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-blue-500 h-full rounded-full"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteRoadmap(item)}
                    disabled={deletingId !== null}
                    aria-label={`Delete roadmap ${item.title}`}
                    className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-rose-500/25 px-3 text-xs font-medium text-rose-300 transition hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deletingId === item.id ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Trash2 className="size-4" aria-hidden="true" />
                    )}
                    {deletingId === item.id ? "Deleting..." : "Delete roadmap"}
                  </button>
                  {isCompleted && (
                    <div className="space-y-2">
                      <p className="text-[11px] leading-4 text-emerald-300">
                        All tasks complete. Build on what you have learned with a personalized next stage.
                      </p>
                      <button
                        type="button"
                        onClick={() => void handleContinueRoadmap(item)}
                        disabled={continuingId !== null}
                        className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 text-xs font-medium text-blue-200 transition hover:bg-blue-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {continuingId === item.id ? (
                          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <Sparkles className="size-4" aria-hidden="true" />
                        )}
                        {continuingId === item.id ? "Building next stage..." : "Generate next stage"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
      </div>
      {error && (
        <p role="alert" className="rounded-lg border border-rose-500/20 bg-rose-500/[0.05] p-3 text-sm text-rose-300">
          {error}
        </p>
      )}
      {continuationMessage && (
        <p role="status" className="rounded-lg border border-emerald-500/20 bg-emerald-500/[0.05] p-3 text-sm text-emerald-300">
          {continuationMessage}
        </p>
      )}
      {roadmaps.length === 0 && (
        <p className="py-12 text-center text-sm text-[var(--app-muted)]">
          No roadmaps have been created for this account yet.
        </p>
      )}
    </div>
  );
}
