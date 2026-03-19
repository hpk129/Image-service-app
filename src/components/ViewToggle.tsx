type ViewMode = "grid" | "list";

type ViewToggleProps = {
  view: ViewMode;
  onViewChange: (view: ViewMode) => void;
};

export function ViewToggle({ view, onViewChange }: ViewToggleProps) {
  return (
    <div className="flex rounded-lg border border-[rgba(23,58,64,0.2)] bg-white/50 p-0.5">
      <button
        type="button"
        onClick={() => onViewChange("grid")}
        aria-label="Grid view"
        title="Grid view"
        className={`rounded-md p-2 transition ${
          view === "grid"
            ? "bg-[rgba(79,184,178,0.2)] text-[var(--lagoon-deep)]"
            : "text-[var(--sea-ink-soft)] hover:bg-[rgba(23,58,64,0.06)] hover:text-[var(--sea-ink)]"
        }`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="14" y="14" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
        </svg>
      </button>
      <button
        type="button"
        onClick={() => onViewChange("list")}
        aria-label="List view"
        title="List view"
        className={`rounded-md p-2 transition ${
          view === "list"
            ? "bg-[rgba(79,184,178,0.2)] text-[var(--lagoon-deep)]"
            : "text-[var(--sea-ink-soft)] hover:bg-[rgba(23,58,64,0.06)] hover:text-[var(--sea-ink)]"
        }`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="8" y1="6" x2="21" y2="6" />
          <line x1="8" y1="12" x2="21" y2="12" />
          <line x1="8" y1="18" x2="21" y2="18" />
          <line x1="3" y1="6" x2="3.01" y2="6" />
          <line x1="3" y1="12" x2="3.01" y2="12" />
          <line x1="3" y1="18" x2="3.01" y2="18" />
        </svg>
      </button>
    </div>
  );
}
