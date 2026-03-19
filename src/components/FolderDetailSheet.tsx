import { useEffect } from "react";
import type { FolderDetails } from "../server/types";

type FolderDetailSheetProps = {
  folder: FolderDetails | null;
  onClose: () => void;
  onDelete: (id: string, name: string) => void;
  onCopyUrl: (url: string) => void;
  copiedUrl: string | null;
};

function formatDate(iso: string | undefined): string {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return "—";
  }
}

export function FolderDetailSheet({
  folder,
  onClose,
  onDelete,
  onCopyUrl,
  copiedUrl,
}: FolderDetailSheetProps) {
  useEffect(() => {
    if (!folder) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [folder, onClose]);

  if (!folder) return null;

  const folderUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/upload?folderId=${folder.id}`;

  const infoRows: { label: string; value: string }[] = [
    { label: "Files", value: String(folder.fileCount) },
    { label: "Subfolders", value: String(folder.folderCount) },
    { label: "Created", value: formatDate(folder.createdAt) },
    { label: "Modified", value: formatDate(folder.updatedAt) },
  ];

  return (
    <aside
      className="flex h-[calc(100vh-3.5rem)] w-full max-w-md shrink-0 flex-col self-start sticky top-14 border-l border-[var(--line)] bg-[var(--surface-strong)]"
      role="complementary"
      aria-label="Folder details"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-[var(--line)] px-5 py-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[rgba(79,184,178,0.12)]">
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
                className="text-[var(--lagoon-deep)]"
              >
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-base font-semibold text-[var(--sea-ink)]">
                {folder.name}
              </h2>
              <span className="mt-1 block text-xs font-mono text-[var(--sea-ink-soft)] opacity-80">
                {folder.id.slice(0, 8)}…
              </span>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => onCopyUrl(folderUrl)}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                copiedUrl === folderUrl
                  ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                  : "text-[var(--lagoon-deep)] hover:bg-[rgba(79,184,178,0.12)]"
              }`}
            >
              {copiedUrl === folderUrl ? (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Copied!
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                  Copy link
                </>
              )}
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="shrink-0 rounded-lg p-2 text-[var(--sea-ink-soft)] transition hover:bg-[rgba(23,58,64,0.06)] hover:text-[var(--sea-ink)]"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* Summary */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-5 py-4">
          <dl className="space-y-4">
            {infoRows.map(({ label, value }) => (
              <div key={label} className="flex flex-col gap-0.5">
                <dt className="text-xs font-medium text-[var(--sea-ink-soft)]">{label}</dt>
                <dd className="text-sm text-[var(--sea-ink)]">{value}</dd>
              </div>
            ))}
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs font-medium text-[var(--sea-ink-soft)]">URL</dt>
              <dd>
                <code className="block max-h-16 overflow-auto break-all rounded bg-[rgba(23,58,64,0.06)] px-3 py-2 text-xs text-[var(--sea-ink-soft)]">
                  {folderUrl}
                </code>
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-[var(--line)] p-4">
        <button
          onClick={() => onDelete(folder.id, folder.name)}
          className="flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            <line x1="10" y1="11" x2="10" y2="17" />
            <line x1="14" y1="11" x2="14" y2="17" />
          </svg>
          Delete folder
        </button>
      </div>
    </aside>
  );
}
