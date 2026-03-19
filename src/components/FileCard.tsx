import type { NodeItem } from "../server/types";

export type ViewMode = "grid" | "list";

type FileCardProps = {
  node: NodeItem;
  view?: ViewMode;
  onDelete: (id: string, name: string) => void;
  onCopyUrl: (imagePath: string) => void;
  onSelect?: (node: NodeItem) => void;
  copiedId: string | null;
};

export function FileCard({
  node,
  view = "grid",
  onDelete,
  onCopyUrl,
  onSelect,
  copiedId,
}: FileCardProps) {
  const handleCardClick = () => {
    if (onSelect && node.type === "file") onSelect(node);
  };

  const deleteBtn = (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onDelete(node.id, node.name);
      }}
      className="shrink-0 rounded-lg p-1.5 text-[var(--sea-ink-soft)] transition hover:bg-red-50 hover:text-red-600"
      title="Delete file"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="14"
        height="14"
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
  );

  if (view === "list") {
    return (
      <div
        className={`island-shell flex cursor-pointer items-center gap-4 rounded-xl p-3 transition hover:-translate-y-0.5 ${
          onSelect ? "cursor-pointer" : ""
        }`}
        onClick={handleCardClick}
        role={onSelect ? "button" : undefined}
      >
        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg">
          {node.imagePath ? (
            <img
              src={node.imagePath}
              alt={node.name}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[rgba(23,58,64,0.05)]">
              <span className="text-xl">🖼️</span>
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-[var(--sea-ink)]">
            {node.name}
          </p>
          <p className="text-xs text-[var(--sea-ink-soft)]">
            {node.mimeType} &middot;{" "}
            {node.sizeBytes
              ? `${(node.sizeBytes / 1024).toFixed(1)} KB`
              : "Unknown size"}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
            node.theme === "dark"
              ? "bg-gray-800 text-gray-100"
              : "bg-amber-100 text-amber-700"
          }`}
        >
          {node.theme}
        </span>
        {node.imagePath && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onCopyUrl(node.imagePath!);
            }}
            className={`shrink-0 flex items-center gap-1.5 rounded px-2.5 py-1 text-[11px] font-semibold transition ${
              copiedId === node.imagePath
                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                : "bg-[rgba(79,184,178,0.14)] text-[var(--lagoon-deep)] hover:bg-[rgba(79,184,178,0.24)]"
            }`}
          >
            {copiedId === node.imagePath ? (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Copied!
              </>
            ) : (
              "Copy URL"
            )}
          </button>
        )}
        {deleteBtn}
      </div>
    );
  }

  const ext = node.mimeType?.split("/").pop()?.toUpperCase() ?? "—";
  const sizeStr = node.sizeBytes
    ? `${(node.sizeBytes / 1024).toFixed(2)} KB`
    : "Unknown size";

  return (
    <div
      className={`island-shell overflow-hidden rounded-lg border border-[var(--line)] ${onSelect ? "cursor-pointer" : ""}`}
      onClick={handleCardClick}
      role={onSelect ? "button" : undefined}
    >
      {node.imagePath ? (
        <img
          src={node.imagePath}
          alt={node.name}
          loading="lazy"
          className="aspect-[4/3] w-full object-cover"
        />
      ) : (
        <div className="flex aspect-[4/3] w-full items-center justify-center bg-[rgba(23,58,64,0.05)]">
          <span className="text-2xl">🖼️</span>
        </div>
      )}
      <div className="border-t border-[var(--line)] p-3">
        <div className="flex items-center gap-2">
          <p className="min-w-0 flex-1 truncate text-sm font-medium text-[var(--sea-ink)]">
            {node.name}
          </p>
          {node.imagePath && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onCopyUrl(node.imagePath!);
              }}
              className={`shrink-0 flex items-center gap-1.5 rounded p-1.5 transition ${
                copiedId === node.imagePath
                  ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                  : "text-[var(--sea-ink-soft)] hover:bg-[rgba(79,184,178,0.14)] hover:text-[var(--lagoon-deep)]"
              }`}
              title={copiedId === node.imagePath ? "Copied!" : "Copy URL"}
            >
              {copiedId === node.imagePath ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
              )}
            </button>
          )}
          {deleteBtn}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          <p className="text-xs text-[var(--sea-ink-soft)]">
            {ext} • {sizeStr}
          </p>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
              node.theme === "dark"
                ? "bg-gray-800 text-gray-100"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {node.theme}
          </span>
        </div>
      </div>
    </div>
  );
}
