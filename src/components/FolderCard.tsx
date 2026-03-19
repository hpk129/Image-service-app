import type { NodeItem } from "../server/types";
import type { ViewMode } from "./FileCard";

type FolderCardProps = {
  folder: NodeItem;
  view?: ViewMode;
  onNavigate: (id: string) => void;
  onDelete: (id: string, name: string) => void;
};

export function FolderCard({
  folder,
  view = "grid",
  onNavigate,
  onDelete,
}: FolderCardProps) {
  if (view === "list") {
    return (
      <div className="island-shell flex items-center gap-4 rounded-lg border border-[var(--line)] px-4 py-3 transition hover:bg-[rgba(23,58,64,0.03)]">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[rgba(23,58,64,0.08)]">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-[var(--sea-ink-soft)]"
          >
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
          </svg>
        </div>
        <button
          onClick={() => onNavigate(folder.id)}
          className="min-w-0 flex-1 truncate text-left text-sm font-medium text-[var(--sea-ink)]"
        >
          {folder.name}
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(folder.id, folder.name);
          }}
          className="shrink-0 rounded-lg p-1.5 text-[var(--sea-ink-soft)] transition hover:bg-red-50 hover:text-red-600"
          title="Delete folder"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            <line x1="10" y1="11" x2="10" y2="17" />
            <line x1="14" y1="11" x2="14" y2="17" />
          </svg>
        </button>
      </div>
    );
  }

  // Grid view - card with folder icon as "preview" (matches FileCard structure)
  return (
    <div
      className="island-shell overflow-hidden rounded-lg border border-[var(--line)] transition hover:-translate-y-0.5"
      onClick={() => onNavigate(folder.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onNavigate(folder.id);
        }
      }}
    >
      <div className="flex aspect-[4/3] w-full cursor-pointer items-center justify-center bg-[rgba(79,184,178,0.08)]">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="64"
          height="64"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-[var(--lagoon-deep)]"
        >
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
        </svg>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-[var(--line)] p-3">
        <span className="min-w-0 truncate text-sm font-medium text-[var(--sea-ink)]">
          {folder.name}
        </span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(folder.id, folder.name);
          }}
          className="shrink-0 rounded-lg p-1.5 text-[var(--sea-ink-soft)] transition hover:bg-red-50 hover:text-red-600"
          title="Delete folder"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            <line x1="10" y1="11" x2="10" y2="17" />
            <line x1="14" y1="11" x2="14" y2="17" />
          </svg>
        </button>
      </div>
    </div>
  );
}
