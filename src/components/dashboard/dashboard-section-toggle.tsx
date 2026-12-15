import { ChevronDown, ChevronUp } from "lucide-react";

export function DashboardSectionToggle({
  collapsed,
  onToggle,
  sectionLabel,
  disabled = false,
}: {
  collapsed: boolean;
  onToggle: () => void;
  sectionLabel: string;
  disabled?: boolean;
}) {
  const Icon = collapsed ? ChevronDown : ChevronUp;

  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      aria-expanded={!collapsed}
      aria-label={`${collapsed ? "Show" : "Hide"} ${sectionLabel}`}
      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] px-3 text-xs font-medium text-[var(--app-muted)] transition hover:border-blue-500/40 hover:text-[var(--app-text)] disabled:cursor-wait disabled:opacity-50"
    >
      {collapsed ? "Show" : "Hide"}
      <Icon className="size-3.5" aria-hidden="true" />
    </button>
  );
}
