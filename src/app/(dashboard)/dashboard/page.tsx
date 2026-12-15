"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { BriefcaseBusiness, CalendarClock, CheckCircle2, Eye, EyeOff, GraduationCap, Loader2 } from "lucide-react";
import { DashboardSectionToggle } from "@/components/dashboard/dashboard-section-toggle";
import { FirstSteps } from "@/components/dashboard/first-steps";
import { TodaysPriorities, type DashboardPriority } from "@/components/dashboard/todays-priorities";
import { ProjectCard } from "@/components/dashboard/project-card";
import { SavedRoadmaps } from "@/components/dashboard/saved-roadmaps";
import { GeneratorModal } from "@/components/dashboard/generator-modal";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import type { GeneratedRoadmap } from "@/components/RoadmapGenerator";
import { fetcher } from "@/lib/api";
import { AssistantLauncher } from "@/components/assistant/assistant-launcher";

interface ApplicationFollowUp {
  id: string;
  company: string;
  position: string;
  nextAction?: string | null;
  followUpAt?: string | null;
  fitAssessment?: object | null;
}

interface CareerProfile {
  careerSummary?: string | null;
  skills?: string | null;
  workHistory?: string | null;
  education?: string | null;
  accomplishments?: string | null;
  experienceLevel?: string | null;
  targetRoles?: string | null;
  preferredLocation?: string | null;
}

const DASHBOARD_VISIBILITY_KEY = "jobhunter:dashboard-visibility:v1";

const DASHBOARD_SECTIONS = [
  "firstSteps",
  "followUps",
  "learningWorkspace",
] as const;

type DashboardSection = (typeof DASHBOARD_SECTIONS)[number];
type DashboardVisibility = Record<DashboardSection, boolean>;

const DEFAULT_DASHBOARD_VISIBILITY: DashboardVisibility = {
  firstSteps: true,
  followUps: true,
  learningWorkspace: true,
};

function parseDashboardVisibility(value: unknown): DashboardVisibility {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Saved dashboard visibility is not a valid object.");
  }

  const saved = value as Record<string, unknown>;
  return DASHBOARD_SECTIONS.reduce(
    (visibility, section) => {
      const savedValue = saved[section];
      visibility[section] =
        typeof savedValue === "boolean"
          ? savedValue
          : DEFAULT_DASHBOARD_VISIBILITY[section];
      return visibility;
    },
    { ...DEFAULT_DASHBOARD_VISIBILITY },
  );
}

function getDaysUntilFollowUp(followUpAt?: string | null) {
  if (!followUpAt) return null;
  const followUpDate = new Date(`${followUpAt.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(followUpDate.getTime())) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((followUpDate.getTime() - today.getTime()) / 86_400_000);
}

function getFollowUpLabel(daysUntil: number) {
  if (daysUntil < 0) return `${Math.abs(daysUntil)} days overdue`;
  if (daysUntil === 0) return "Due today";
  if (daysUntil === 1) return "Due tomorrow";
  return `Due in ${daysUntil} days`;
}

function formatFollowUpDate(followUpAt?: string | null) {
  if (!followUpAt) return null;
  const date = new Date(`${followUpAt.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function DashboardPage() {
  const [roadmaps, setRoadmaps] = useState<GeneratedRoadmap[]>([]);
  const [activeRoadmapId, setActiveRoadmapId] = useState<string | null>(null);
  const [roadmapsLoading, setRoadmapsLoading] = useState(true);
  const [roadmapsError, setRoadmapsError] = useState<string | null>(null);
  const [followUpApplications, setFollowUpApplications] = useState<
    ApplicationFollowUp[]
  >([]);
  const [followUpsLoading, setFollowUpsLoading] = useState(true);
  const [followUpsError, setFollowUpsError] = useState<string | null>(null);
  const [careerProfileStarted, setCareerProfileStarted] = useState(false);
  const [careerProfileLoading, setCareerProfileLoading] = useState(true);
  const [careerProfileError, setCareerProfileError] = useState<string | null>(
    null,
  );
  const [dashboardVisibility, setDashboardVisibility] =
    useState<DashboardVisibility>(DEFAULT_DASHBOARD_VISIBILITY);
  const [visibilityLoaded, setVisibilityLoaded] = useState(false);
  const [visibilityError, setVisibilityError] = useState<string | null>(null);
  const activeRoadmap =
    roadmaps.find((roadmap) => roadmap.id === activeRoadmapId) ?? null;

  useEffect(() => {
    window.queueMicrotask(() => {
      try {
        const savedPreferences = window.localStorage.getItem(
          DASHBOARD_VISIBILITY_KEY,
        );
        if (savedPreferences) {
          setDashboardVisibility(
            parseDashboardVisibility(JSON.parse(savedPreferences)),
          );
        }
      } catch (loadError: unknown) {
        console.error(
          "Failed to load dashboard visibility preferences:",
          loadError,
        );
        setVisibilityError(
          "Saved section visibility could not be loaded. All sections are shown.",
        );
      } finally {
        setVisibilityLoaded(true);
      }
    });
  }, []);

  function saveDashboardVisibility(nextVisibility: DashboardVisibility) {
    try {
      window.localStorage.setItem(
        DASHBOARD_VISIBILITY_KEY,
        JSON.stringify(nextVisibility),
      );
      setVisibilityError(null);
    } catch (saveError: unknown) {
      console.error("Failed to save dashboard visibility preferences:", saveError);
      setVisibilityError(
        "Your visibility change is active for now but could not be saved.",
      );
    }
  }

  function toggleDashboardSection(section: DashboardSection) {
    const nextVisibility = {
      ...dashboardVisibility,
      [section]: !dashboardVisibility[section],
    };
    setDashboardVisibility(nextVisibility);
    saveDashboardVisibility(nextVisibility);
  }

  function setAllDashboardSections(visible: boolean) {
    const nextVisibility = DASHBOARD_SECTIONS.reduce(
      (next, section) => {
        next[section] = visible;
        return next;
      },
      { ...DEFAULT_DASHBOARD_VISIBILITY },
    );
    setDashboardVisibility(nextVisibility);
    saveDashboardVisibility(nextVisibility);
  }

  useEffect(() => {
    async function loadRoadmaps() {
      try {
        const data = await fetcher<GeneratedRoadmap[]>("/roadmaps");
        if (!Array.isArray(data)) {
          throw new Error("Unexpected roadmaps response.");
        }
        setRoadmaps(data);
        setActiveRoadmapId(data[0]?.id ?? null);
      } catch (err) {
        console.error("Failed to load roadmaps:", err);
        setRoadmapsError(
          err instanceof Error ? err.message : "Unable to load roadmaps.",
        );
      } finally {
        setRoadmapsLoading(false);
      }
    }

    loadRoadmaps();
  }, []);

  useEffect(() => {
    async function loadCareerProfile() {
      try {
        const data = await fetcher<CareerProfile>("/career-profile");
        if (!data || typeof data !== "object") {
          throw new Error("Unexpected career profile response.");
        }
        setCareerProfileStarted(
          [
            data.careerSummary,
            data.skills,
            data.workHistory,
            data.education,
            data.accomplishments,
            data.experienceLevel,
            data.targetRoles,
            data.preferredLocation,
          ].some((value) => Boolean(value?.trim())),
        );
      } catch (loadError) {
        setCareerProfileError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load career profile.",
        );
      } finally {
        setCareerProfileLoading(false);
      }
    }

    loadCareerProfile();
  }, []);

  useEffect(() => {
    async function loadFollowUps() {
      try {
        const data = await fetcher<ApplicationFollowUp[]>("/applications");
        if (!Array.isArray(data)) {
          throw new Error("Unexpected applications response.");
        }
        setFollowUpApplications(data);
      } catch (loadError) {
        setFollowUpsError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load application follow-ups.",
        );
      } finally {
        setFollowUpsLoading(false);
      }
    }

    loadFollowUps();
  }, []);

  const dueFollowUps = followUpApplications
    .flatMap((application) => {
      const daysUntil = getDaysUntilFollowUp(application.followUpAt);
      return daysUntil !== null && daysUntil <= 7
        ? [{ ...application, daysUntil }]
        : [];
    })
    .sort((left, right) => left.daysUntil - right.daysUntil);
  const overdueFollowUps = dueFollowUps.filter(
    (application) => application.daysUntil < 0,
  ).length;
  const upcomingFollowUps = dueFollowUps.filter(
    (application) => application.daysUntil >= 0,
  ).length;
  const nextLearningTask = activeRoadmap?.projects
    .flatMap((project) =>
      project.tasks
        .filter((task) => !task.completed)
        .map((task) => ({ ...task, projectTitle: project.title })),
    )[0];

  const todaysPriorities: DashboardPriority[] = [
    ...dueFollowUps.slice(0, 2).map((application) => ({
      id: "follow-up-" + application.id,
      title: application.company + " · " + application.position,
      description:
        application.nextAction || "Review this application and complete your planned follow-up.",
      href: "/applications#application-" + application.id,
      label: getFollowUpLabel(application.daysUntil),
      tone: (application.daysUntil < 0 ? "urgent" : "soon") as "urgent" | "soon",
    })),
    ...(nextLearningTask
      ? [{
          id: "task-" + nextLearningTask.id,
          title: nextLearningTask.label,
          description: "Continue " + nextLearningTask.projectTitle + " in your active learning roadmap.",
          href: "/dashboard#active-roadmap",
          label: "Learning next step",
          tone: "next" as const,
        }]
      : roadmaps.length === 0
        ? [{
            id: "create-learning-plan",
            title: "Create your first learning roadmap",
            description: "Turn a target role into practical projects and tasks.",
            href: "/roadmaps",
            label: "Get started",
            tone: "next" as const,
          }]
        : []),
  ];
  const handleRoadmapGenerated = (newRoadmap: GeneratedRoadmap) => {
    setRoadmaps((currentRoadmaps) => [
      newRoadmap,
      ...currentRoadmaps.filter((roadmap) => roadmap.id !== newRoadmap.id),
    ]);
    setActiveRoadmapId(newRoadmap.id);
  };

  const handleToggleTask = async (
    taskId: string,
    currentCompleted: boolean,
  ) => {
    if (!activeRoadmap) return;

    const nextCompleted = !currentCompleted;

    const updatedProjects = activeRoadmap.projects.map((project) => ({
      ...project,
      tasks: project.tasks.map((task) =>
        task.id === taskId ? { ...task, completed: nextCompleted } : task,
      ),
    }));

    setRoadmaps((currentRoadmaps) =>
      currentRoadmaps.map((roadmap) =>
        roadmap.id === activeRoadmap.id
          ? { ...roadmap, projects: updatedProjects }
          : roadmap,
      ),
    );

    try {
      // Updated to toggle task status via FastAPI helper
      await fetcher(`/tasks/${taskId}`, {
        method: "PATCH",
        body: JSON.stringify({ completed: nextCompleted }),
      });
    } catch (err) {
      console.error("Failed to update task state:", err);
    }
  };

  const allTasks = activeRoadmap?.projects?.flatMap((p) => p.tasks) || [];
  const completedTasksCount = allTasks.filter((t) => t.completed).length;
  const totalTasksCount = allTasks.length;
  const hasCompletedTask = roadmaps.some((roadmap) =>
    roadmap.projects.some((project) =>
      project.tasks.some((task) => task.completed),
    ),
  );
  const progressPercentage =
    totalTasksCount > 0
      ? Math.round((completedTasksCount / totalTasksCount) * 100)
      : 0;

  return (
    <div className="w-full space-y-6">
      <DashboardPageHeader
        title="Your career dashboard"
        description="A clear view of your job search, next steps, and skill-building progress."
      >
        <GeneratorModal
          buttonLabel="Create learning roadmap"
          onRoadmapGenerated={handleRoadmapGenerated}
        />
        <AssistantLauncher
          label="Ask for guidance"
          prompt="Help me decide on a practical next step for my job search."
        />
      </DashboardPageHeader>

      <section aria-label="Your career at a glance" className="grid grid-cols-2 gap-2 sm:gap-3 xl:grid-cols-4">
        {[
          { label: "Applications tracked", value: followUpsLoading ? "--" : followUpApplications.length, detail: "Roles in your pipeline", icon: BriefcaseBusiness, href: "/applications" },
          { label: "Learning plans", value: roadmapsLoading ? "--" : roadmaps.length, detail: "Roadmaps created", icon: GraduationCap, href: "/roadmaps" },
          { label: "Tasks completed", value: roadmapsLoading ? "--" : roadmaps.reduce((count, roadmap) => count + roadmap.projects.reduce((projectCount, project) => projectCount + project.tasks.filter((task) => task.completed).length, 0), 0), detail: "Small steps add up", icon: CheckCircle2, href: "/dashboard#active-roadmap" },
          { label: "Follow-ups due", value: followUpsLoading ? "--" : dueFollowUps.length, detail: "Within the next 7 days", icon: CalendarClock, href: "/applications" },
        ].map((metric) => {
          const Icon = metric.icon;
          return (
            <Link key={metric.label} href={metric.href} className="group min-w-0 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-raised)] p-3 transition hover:border-blue-500/40 hover:bg-blue-500/[0.035] sm:p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="min-w-0 text-[11px] font-medium leading-4 text-[var(--app-muted)] sm:text-xs">{metric.label}</span>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-blue-500/20 bg-blue-500/10 text-blue-400 sm:size-9 sm:rounded-xl"><Icon className="size-4" aria-hidden="true" /></span>
              </div>
              <p className="mt-2 text-xl font-bold tracking-tight text-[var(--app-text)] sm:mt-3 sm:text-2xl">{metric.value}</p>
              <p className="mt-1 text-[10px] leading-4 text-[var(--app-muted)] sm:text-[11px]">{metric.detail}</p>
            </Link>
          );
        })}
      </section>

      <TodaysPriorities
        priorities={todaysPriorities}
        loading={followUpsLoading || roadmapsLoading}
        error={Boolean(followUpsError || roadmapsError)}
      />

      <section
        aria-label="Dashboard visibility controls"
        className="flex flex-col items-start justify-between gap-3 border-b border-[var(--app-border)] pb-4 sm:flex-row sm:items-center"
      >
        <div>
          <h2 className="text-xs font-semibold text-[var(--app-text)]">
            Customize your dashboard
          </h2>
          <p className="mt-1 text-[11px] text-[var(--app-muted)]">
            Show or hide sections. Your choices are saved on this device.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setAllDashboardSections(true)}
            disabled={
              !visibilityLoaded ||
              DASHBOARD_SECTIONS.every(
                (section) => dashboardVisibility[section],
              )
            }
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--app-border)] px-3 text-xs font-medium text-[var(--app-text)] transition hover:border-blue-500/40 hover:text-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Eye className="size-3.5" aria-hidden="true" />
            Show all
          </button>
          <button
            type="button"
            onClick={() => setAllDashboardSections(false)}
            disabled={
              !visibilityLoaded ||
              DASHBOARD_SECTIONS.every(
                (section) => !dashboardVisibility[section],
              )
            }
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--app-border)] px-3 text-xs font-medium text-[var(--app-text)] transition hover:border-blue-500/40 hover:text-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <EyeOff className="size-3.5" aria-hidden="true" />
            Hide all
          </button>
        </div>
      </section>

      {visibilityError && (
        <p role="status" className="text-xs text-amber-300">
          {visibilityError}
        </p>
      )}

      {roadmapsError && (
        <p role="alert" className="text-xs text-rose-400">
          {roadmapsError}
        </p>
      )}

      {careerProfileError && (
        <p role="alert" className="text-xs text-rose-400">
          Unable to load your first-step checklist: {careerProfileError}
        </p>
      )}

      {!roadmapsLoading &&
        !followUpsLoading &&
        !careerProfileLoading &&
        !roadmapsError &&
        !followUpsError &&
        !careerProfileError && (
          <FirstSteps
            completed={[
              careerProfileStarted,
              followUpApplications.length > 0,
              roadmaps.length > 0,
              hasCompletedTask,
            ]}
            collapsed={!dashboardVisibility.firstSteps}
            onToggle={() => toggleDashboardSection("firstSteps")}
            disabled={!visibilityLoaded}
          />
        )}

      <section
        aria-labelledby="follow-ups-heading"
        className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-raised)] p-4 sm:p-5"
      >
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2
              id="follow-ups-heading"
              className="text-sm font-semibold text-[var(--app-text)]"
            >
              Application follow-ups
            </h2>
            <p className="mt-1 text-xs text-[var(--app-muted)]">
              Overdue and due within the next 7 days
            </p>
          </div>
          <div className="flex w-full flex-wrap items-center justify-between gap-3 sm:w-auto sm:justify-end">
            <Link
              href="/applications"
              className="text-xs font-medium text-blue-500 hover:text-blue-600 dark:text-blue-300 dark:hover:text-blue-200"
            >
              Manage applications
            </Link>
            <DashboardSectionToggle
              collapsed={!dashboardVisibility.followUps}
              onToggle={() => toggleDashboardSection("followUps")}
              sectionLabel="application follow-ups"
              disabled={!visibilityLoaded}
            />
          </div>
        </div>

        {dashboardVisibility.followUps && (
          <div className="mt-4 space-y-3 sm:space-y-4">
            {followUpsLoading ? (
              <div className="flex items-center gap-2 py-3 text-xs text-[var(--app-muted)]">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading follow-ups...
              </div>
            ) : followUpsError ? (
              <p role="alert" className="text-xs text-rose-400">
                {followUpsError}
              </p>
            ) : dueFollowUps.length === 0 ? (
              <p className="py-3 text-xs text-[var(--app-muted)]">
                Nothing is due this week. Your scheduled follow-ups remain
                available in Applications.
              </p>
            ) : (
              <>
                <div className="flex flex-wrap gap-3 text-xs">
                  <span className="rounded-lg border border-rose-500/20 bg-rose-500/5 px-3 py-2 text-rose-300">
                    {overdueFollowUps} overdue
                  </span>
                  <span className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-amber-200">
                    {upcomingFollowUps} due this week
                  </span>
                </div>
                <ul className="space-y-2 sm:space-y-0 sm:divide-y sm:divide-[var(--app-border)]">
                  {dueFollowUps.slice(0, 5).map((application) => (
                    <li
                      key={application.id}
                      className={`flex min-w-0 flex-col gap-3 rounded-xl border p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:rounded-none sm:border-0 sm:bg-transparent sm:px-0 sm:py-3 sm:first:pt-0 sm:last:pb-0 ${application.daysUntil < 0 ? "border-rose-500/30 bg-rose-500/[0.045] sm:border-0 sm:bg-transparent" : application.daysUntil === 0 ? "border-amber-500/30 bg-amber-500/[0.045] sm:border-0 sm:bg-transparent" : "border-[var(--app-border)] bg-[var(--app-surface)]"}`}
                    >
                      <Link
                        href={`/applications#application-${application.id}`}
                        className="min-w-0 flex-1 hover:text-blue-300"
                      >
                        <p className="break-words text-xs font-semibold leading-5 text-[var(--app-text)]">
                          {application.company} · {application.position}
                        </p>
                        <p className="mt-1 break-words text-[11px] leading-4 text-[var(--app-muted)]">
                          {application.nextAction ||
                            "Follow up on this application"}
                        </p>
                      </Link>
                      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 sm:flex-col sm:items-end sm:justify-center">
                        <span
                          className={`inline-flex w-fit items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                            application.daysUntil < 0
                              ? "border-rose-500/25 bg-rose-500/10 text-rose-500 dark:text-rose-300"
                              : application.daysUntil === 0
                                ? "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-200"
                                : "border-[var(--app-border)] bg-[var(--app-surface-raised)] text-[var(--app-muted)]"
                          }`}
                        >
                          {getFollowUpLabel(application.daysUntil)}
                        </span>
                        {formatFollowUpDate(application.followUpAt) && (
                          <span className="text-[10px] text-[var(--app-muted)]">
                            {formatFollowUpDate(application.followUpAt)}
                          </span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </section>

      <section
        aria-labelledby="learning-workspace-heading"
        className="overflow-hidden rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-raised)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--app-border)] px-5 py-4">
          <div>
            <h2
              id="learning-workspace-heading"
              className="text-sm font-semibold text-[var(--app-text)]"
            >
              Learning workspace
            </h2>
            <p className="mt-1 text-xs text-[var(--app-muted)]">
              Roadmap progress, active projects, and saved learning plans
            </p>
          </div>
          <DashboardSectionToggle
            collapsed={!dashboardVisibility.learningWorkspace}
            onToggle={() => toggleDashboardSection("learningWorkspace")}
            sectionLabel="learning workspace"
            disabled={!visibilityLoaded}
          />
        </div>

        {dashboardVisibility.learningWorkspace && (
          <div className="grid grid-cols-12 items-start gap-4 p-3 sm:gap-6 sm:p-5">
            <div
              id="active-roadmap"
              className="col-span-12 space-y-6 xl:col-span-8"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-raised)] p-5">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--app-muted)]">
                    Overall Progress
                  </span>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-[var(--app-text)]">
                      {activeRoadmap ? `${progressPercentage}%` : "--"}
                    </span>
                    <span className="font-mono text-xs text-[var(--app-muted)]">
                      {activeRoadmap
                        ? `(${completedTasksCount}/${totalTasksCount} tasks completed)`
                        : "No roadmap selected"}
                    </span>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--app-border)]">
                    <div
                      className="h-full bg-blue-500 transition-all duration-300"
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-raised)] p-5">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--app-muted)]">
                    Skill Readiness Score
                  </span>
                  <div className="mt-2 flex items-center gap-3">
                    <span className="text-3xl font-bold text-amber-400">
                      {activeRoadmap ? (
                        activeRoadmap.title.startsWith("Proof Sprint:") ? (
                          <span className="text-sm font-normal text-[var(--app-muted)]">
                            Not scored
                          </span>
                        ) : (
                          <>
                            {activeRoadmap.readinessScore}
                            <span className="text-sm font-normal text-[var(--app-muted)]">
                              /100
                            </span>
                          </>
                        )
                      ) : (
                        "--"
                      )}
                    </span>
                    <span className="text-[10px] text-[var(--app-muted)]">
                      {activeRoadmap
                        ? activeRoadmap.title.startsWith("Proof Sprint:")
                          ? "Proof sprint"
                          : "Current roadmap"
                        : "No roadmap selected"}
                    </span>
                  </div>
                </div>
              </div>

              {activeRoadmap?.projects.length ? (
                activeRoadmap.projects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    id={project.id}
                    title={project.title}
                    description={project.description}
                    level={project.level}
                    tasks={project.tasks}
                    onToggleTask={handleToggleTask}
                  />
                ))
              ) : activeRoadmap ? (
                <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-raised)] p-12 text-center text-sm text-[var(--app-muted)]">
                  This roadmap has no project tasks yet.
                </div>
              ) : (
                <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-raised)] p-12 text-center text-sm text-[var(--app-muted)]">
                  No active tasks found. Click{" "}
                  <strong>Create learning roadmap</strong> above to get
                  started.
                </div>
              )}
            </div>

            <div className="col-span-12 xl:col-span-4">
              <SavedRoadmaps
                roadmaps={roadmaps}
                activeRoadmapId={activeRoadmapId}
                onSelect={setActiveRoadmapId}
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
