import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  Check,
  CircleUserRound,
  Map,
  Sparkles,
} from "lucide-react";
import { DashboardSectionToggle } from "@/components/dashboard/dashboard-section-toggle";

const steps = [
  {
    title: "Add your career details",
    description: "Share your skills and the roles you want to explore.",
    href: "/settings",
    action: "Set up your profile",
    icon: CircleUserRound,
  },
  {
    title: "Track a job you like",
    description: "Keep the role, application status, and next step together.",
    href: "/applications",
    action: "Open applications",
    icon: BriefcaseBusiness,
  },
  {
    title: "Make a learning plan",
    description: "Turn a target role into practical projects and tasks.",
    href: "/roadmaps",
    action: "Explore roadmaps",
    icon: Map,
  },
  {
    title: "Complete one small task",
    description: "Build momentum at your own pace—there are no quotas.",
    href: "/dashboard#active-roadmap",
    action: "Choose a task",
    icon: Check,
  },
] as const;

export function FirstSteps({
  completed,
  collapsed,
  onToggle,
  disabled,
}: {
  completed: boolean[];
  collapsed: boolean;
  onToggle: () => void;
  disabled: boolean;
}) {
  const completedCount = completed.filter(Boolean).length;
  const nextStepIndex = completed.findIndex((isComplete) => !isComplete);

  if (nextStepIndex === -1) return null;

  return (
    <section
      aria-labelledby="first-steps-heading"
      className="overflow-hidden rounded-2xl border border-blue-500/20 bg-[var(--app-surface-raised)]"
    >
      <div className="border-b border-[var(--app-border)] bg-gradient-to-r from-blue-500/[0.08] via-transparent to-violet-500/[0.05] px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:gap-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-300">
              <Sparkles className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="first-steps-heading"
                className="text-sm font-semibold text-[var(--app-text)]"
              >
                Your first steps
              </h2>
              <p className="mt-1 max-w-xl text-xs leading-5 text-[var(--app-muted)]">
                A simple path to get started. Skip anything that is not useful
                right now and come back whenever you like.
              </p>
            </div>
          </div>
          <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">
            <span className="rounded-full border border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-1.5 text-xs font-medium text-[var(--app-text)]">
              {completedCount} of {steps.length} complete
            </span>
            <DashboardSectionToggle
              collapsed={collapsed}
              onToggle={onToggle}
              sectionLabel="first steps"
              disabled={disabled}
            />
          </div>
        </div>
        {!collapsed && (
          <div
            className="mt-4 h-1.5 overflow-hidden rounded-full bg-[var(--app-border)]"
            role="progressbar"
            aria-label="First steps progress"
            aria-valuemin={0}
            aria-valuemax={steps.length}
            aria-valuenow={completedCount}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-400 transition-all"
              style={{ width: `${(completedCount / steps.length) * 100}%` }}
            />
          </div>
        )}
      </div>

      {!collapsed && (
        <ol className="grid gap-2 p-3 sm:grid-cols-2 sm:gap-2.5 sm:p-5 xl:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isComplete = completed[index];
            const isNext = index === nextStepIndex;

            return (
              <li
                key={step.title}
                className={`flex min-w-0 min-h-36 flex-col rounded-xl border p-3 sm:p-3.5 ${
                  isNext
                    ? "border-blue-500/30 bg-blue-500/[0.05]"
                    : isComplete
                      ? "border-emerald-500/20 bg-emerald-500/[0.035]"
                      : "border-[var(--app-border)] bg-[var(--app-surface)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`flex size-8 items-center justify-center rounded-lg border ${
                      isComplete
                        ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                        : "border-[var(--app-border)] bg-[var(--app-surface)] text-[var(--app-muted)]"
                    }`}
                  >
                    {isComplete ? (
                      <Check className="size-4" aria-hidden="true" />
                    ) : (
                      <Icon className="size-4" aria-hidden="true" />
                    )}
                  </span>
                  <span
                    className={`text-[10px] font-medium ${
                      isComplete
                        ? "text-emerald-300"
                        : isNext
                          ? "text-blue-600 dark:text-blue-300"
                          : "text-[var(--app-muted)]"
                    }`}
                  >
                    {isComplete
                      ? "Complete"
                      : isNext
                        ? "Next step"
                        : `Step ${index + 1}`}
                  </span>
                </div>
                <h3 className="mt-3 text-xs font-semibold text-[var(--app-text)]">
                  {step.title}
                </h3>
                <p className="mt-1 flex-1 text-[11px] leading-4 text-[var(--app-muted)]">
                  {step.description}
                </p>
                {!isComplete && (
                  <Link
                    href={step.href}
                    className={`mt-3 inline-flex w-fit items-center gap-1 text-[11px] font-semibold ${
                      isNext
                        ? "text-blue-300 hover:text-blue-200"
                        : "text-[var(--app-muted)] hover:text-[var(--app-text)]"
                    }`}
                  >
                    {step.action}
                    <ArrowRight className="size-3" aria-hidden="true" />
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
