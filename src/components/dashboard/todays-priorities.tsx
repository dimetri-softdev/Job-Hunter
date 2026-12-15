import Link from "next/link";
import { ArrowUpRight, CalendarClock, CheckCircle2, CircleDot, ListChecks } from "lucide-react";

export interface DashboardPriority {
  id: string;
  title: string;
  description: string;
  href: string;
  label: string;
  tone: "urgent" | "soon" | "next";
}

const toneStyles = {
  urgent: "border-rose-500/25 bg-rose-500/[0.06] text-rose-600 dark:text-rose-300",
  soon: "border-amber-500/25 bg-amber-500/[0.06] text-amber-700 dark:text-amber-200",
  next: "border-blue-500/25 bg-blue-500/[0.06] text-blue-700 dark:text-blue-200",
} as const;

export function TodaysPriorities({
  priorities,
  loading,
  error,
}: {
  priorities: DashboardPriority[];
  loading: boolean;
  error?: boolean;
}) {
  return (
    <section
      aria-labelledby="todays-priorities-heading"
      className="overflow-hidden rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-raised)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--app-border)] px-4 py-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-300">
            <ListChecks className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h2 id="todays-priorities-heading" className="text-sm font-semibold text-[var(--app-text)]">
              Today&apos;s priorities
            </h2>
            <p className="mt-1 text-xs text-[var(--app-muted)]">
              A short list based on your applications and learning progress.
            </p>
          </div>
        </div>
        {!loading && (
          <span className="rounded-full border border-[var(--app-border)] bg-[var(--app-surface)] px-2.5 py-1 text-[10px] font-medium text-[var(--app-muted)]">
            {priorities.length} {priorities.length === 1 ? "priority" : "priorities"}
          </span>
        )}
      </div>

      <div className="p-3 sm:p-4">
        {loading ? (
          <p className="py-3 text-xs text-[var(--app-muted)]">Finding your next steps...</p>
        ) : error ? (
          <p role="status" className="py-3 text-xs text-[var(--app-muted)]">Priorities are unavailable right now. Your applications and learning plans are still accessible below.</p>
        ) : priorities.length > 0 ? (
          <ol className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {priorities.map((priority, index) => (
              <li key={priority.id} className="min-w-0">
                <Link
                  href={priority.href}
                  className="group flex h-full min-w-0 items-start gap-3 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] p-3 transition hover:border-blue-500/40 hover:bg-blue-500/[0.035]"
                >
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-[var(--app-border)] bg-[var(--app-surface-raised)] text-[var(--app-muted)]">
                    {priority.tone === "urgent" ? (
                      <CalendarClock className="size-3.5" aria-hidden="true" />
                    ) : priority.tone === "soon" ? (
                      <CircleDot className="size-3.5" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="size-3.5" aria-hidden="true" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-semibold text-[var(--app-muted)]">#{index + 1}</span>
                      <span className={`rounded-full border px-2 py-0.5 text-[9px] font-semibold ${toneStyles[priority.tone]}`}>
                        {priority.label}
                      </span>
                    </span>
                    <span className="mt-2 block break-words text-xs font-semibold leading-5 text-[var(--app-text)]">
                      {priority.title}
                    </span>
                    <span className="mt-1 block break-words text-[11px] leading-4 text-[var(--app-muted)]">
                      {priority.description}
                    </span>
                    <span className="mt-3 inline-flex items-center gap-1 text-[10px] font-semibold text-blue-600 transition group-hover:text-blue-500 dark:text-blue-300 dark:group-hover:text-blue-200">
                      Open next step <ArrowUpRight className="size-3" aria-hidden="true" />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.04] px-4 py-4">
            <p className="text-xs font-semibold text-[var(--app-text)]">You&apos;re up to date.</p>
            <p className="mt-1 text-xs leading-5 text-[var(--app-muted)]">
              No urgent follow-ups or unfinished tasks are waiting in your current dashboard data. Keep building at your own pace.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
