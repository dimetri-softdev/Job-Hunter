import type { ReactNode } from "react";

export function DashboardPageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 border-b border-[var(--app-border)] pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400">
          Your workspace
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--app-text)] sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm leading-6 text-[var(--app-muted)]">
          {description}
        </p>
      </div>
      {children && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {children}
        </div>
      )}
    </header>
  );
}
