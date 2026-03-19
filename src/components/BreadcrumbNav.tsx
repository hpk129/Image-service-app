import type { Breadcrumb } from "../server/types";

type BreadcrumbNavProps = {
  breadcrumbs: Breadcrumb[];
  currentFolderId: string | null;
  onNavigateToFolder: (id: string) => void;
  onNavigateToRoot: () => void;
};

export function BreadcrumbNav({
  breadcrumbs,
  currentFolderId,
  onNavigateToFolder,
  onNavigateToRoot,
}: BreadcrumbNavProps) {
  return (
    <nav className="flex min-w-0 items-center gap-1 text-sm">
      <button
        onClick={onNavigateToRoot}
        aria-label="My Drive"
        className={`flex items-center gap-1.5 rounded px-2 py-1.5 transition ${
          !currentFolderId
            ? "font-medium text-[var(--sea-ink)]"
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
          <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      </button>
      {breadcrumbs.map((crumb) => (
        <span key={crumb.id} className="flex min-w-0 items-center gap-1">
          <span className="shrink-0 text-[var(--sea-ink-soft)]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </span>
          <button
            onClick={() => onNavigateToFolder(crumb.id)}
            title={crumb.name}
            className={`max-w-[140px] truncate rounded px-2 py-1.5 transition sm:max-w-[180px] ${
              crumb.id === currentFolderId
                ? "font-medium text-[var(--sea-ink)]"
                : "text-[var(--sea-ink-soft)] hover:bg-[rgba(23,58,64,0.06)] hover:text-[var(--sea-ink)]"
            }`}
          >
            {crumb.name}
          </button>
        </span>
      ))}
    </nav>
  );
}
