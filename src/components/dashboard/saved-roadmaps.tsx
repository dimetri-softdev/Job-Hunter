interface SavedRoadmap {
  id: string;
  title: string;
  createdAt: string;
  projects: { tasks: { completed: boolean }[] }[];
}

interface SavedRoadmapsProps {
  roadmaps: SavedRoadmap[];
  activeRoadmapId: string | null;
  onSelect: (roadmapId: string) => void;
}

export function SavedRoadmaps({
  roadmaps,
  activeRoadmapId,
  onSelect,
}: SavedRoadmapsProps) {
  return (
    <div className="bg-[var(--app-surface-raised)] border border-[var(--app-border)] rounded-2xl p-5 space-y-4">
      <div className="flex justify-between items-center pb-2 border-b border-[var(--app-border)]">
        <div>
          <h3 className="font-semibold text-[var(--app-text)] text-sm">Saved roadmaps</h3>
          <p className="mt-1 text-[11px] leading-4 text-[var(--app-muted)]">
            Select one to view its projects and tasks on your dashboard.
          </p>
        </div>
        <span className="text-xs bg-[var(--app-bg)] text-[var(--app-muted)] px-2 py-0.5 rounded-full font-mono">
          {roadmaps.length}
        </span>
      </div>

      {roadmaps.length === 0 ? (
        <p className="py-5 text-center text-xs text-[var(--app-muted)]">
          No saved roadmaps yet.
        </p>
      ) : (
        <div className="space-y-2.5">
          {roadmaps.map((item) => {
            const tasks = item.projects.flatMap((project) => project.tasks);
            const completed = tasks.filter((task) => task.completed).length;
            const progress = tasks.length
              ? Math.round((completed / tasks.length) * 100)
              : 0;
            const isActive = item.id === activeRoadmapId;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                aria-pressed={isActive}
                className={`w-full rounded-xl border p-3.5 text-left transition-all ${
                  isActive
                    ? "border-blue-500/50 bg-blue-500/[0.06] shadow-lg shadow-blue-500/5"
                    : "border-[var(--app-border)] bg-[var(--app-bg)] hover:border-blue-500/40 hover:bg-blue-500/[0.035]"
                }`}
              >
                <div className="mb-2 flex items-center justify-between gap-3">
                  <h4 className="truncate text-xs font-semibold text-[var(--app-text)]">
                    {item.title}
                  </h4>
                  <span className="shrink-0 text-[10px] text-[var(--app-muted)] font-mono">
                    {new Date(item.createdAt).toLocaleDateString(undefined, {
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--app-border)]">
                    <div
                      className="h-full rounded-full bg-blue-500 transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <span className="w-7 text-right text-[10px] text-[var(--app-muted)] font-mono">
                    {progress}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
