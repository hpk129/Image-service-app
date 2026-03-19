import { useEffect, useState } from "react";
import type { NodeItem } from "../server/types";

type ImageDetailSheetProps = {
  node: NodeItem | null;
  onClose: () => void;
  onDelete: (id: string, name: string) => void;
  onCopyUrl: (imagePath: string) => void;
  copiedId: string | null;
};

type TabId = "summary" | "metadata";

function formatMimeType(mime: string | null): string {
  if (!mime) return "—";
  const match = mime.match(/image\/(\w+)/i);
  return match ? match[1].toUpperCase() : mime;
}

export function ImageDetailSheet({
  node,
  onClose,
  onDelete,
  onCopyUrl,
  copiedId,
}: ImageDetailSheetProps) {
  const [activeTab, setActiveTab] = useState<TabId>("summary");
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    if (!node) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [node, onClose]);

  useEffect(() => {
    if (!node?.imagePath) {
      setDimensions(null);
      return;
    }
    const img = new Image();
    img.onload = () => setDimensions({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => setDimensions(null);
    img.src = node.imagePath;
  }, [node?.imagePath]);

  if (!node) return null;

  const fullUrl = node.imagePath
    ? `${typeof window !== "undefined" ? window.location.origin : ""}${node.imagePath}`
    : "";

  const infoRows: { label: string; value: string }[] = [
    { label: "Dimensions", value: dimensions ? `${dimensions.width} × ${dimensions.height}` : "—" },
    {
      label: "Size",
      value: node.sizeBytes ? `${(node.sizeBytes / 1024).toFixed(2)} KB` : "—",
    },
    { label: "Format", value: formatMimeType(node.mimeType) },
    { label: "Theme", value: node.theme },
    { label: "Path", value: node.imagePath ?? "—" },
  ];

  return (
    <aside
      className="flex h-[calc(100vh-3.5rem)] w-full max-w-md shrink-0 flex-col self-start sticky top-14 border-l border-[var(--line)] bg-[var(--surface-strong)]"
      role="complementary"
      aria-label="Image details"
    >
        {/* Header: filename + actions + close */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--line)] px-5 py-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              {node.imagePath && (
                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-[rgba(23,58,64,0.06)]">
                  <img
                    src={node.imagePath}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-base font-semibold text-[var(--sea-ink)]">
                  {node.name}
                </h2>
                <div className="mt-1 flex items-center gap-3 text-xs text-[var(--sea-ink-soft)]">
                  {node.imagePath && (
                    <span className="flex items-center gap-1 truncate">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                      </svg>
                      {node.imagePath}
                    </span>
                  )}
                  <span className="shrink-0 font-mono text-[10px] text-[var(--sea-ink-soft)] opacity-80">
                    {node.id.slice(0, 8)}…
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => node.imagePath && onCopyUrl(node.imagePath)}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                  copiedId === node.imagePath
                    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                    : "text-[var(--lagoon-deep)] hover:bg-[rgba(79,184,178,0.12)]"
                }`}
              >
                {copiedId === node.imagePath ? (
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
              <button
                type="button"
                className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--sea-ink-soft)] transition hover:bg-[rgba(23,58,64,0.06)]"
                title="Edit (coming soon)"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
                Edit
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

        {/* Tabs */}
        <div className="flex border-b border-[var(--line)] px-5">
          <button
            type="button"
            onClick={() => setActiveTab("summary")}
            className={`border-b-2 px-4 py-3 text-sm font-medium transition ${
              activeTab === "summary"
                ? "border-[var(--lagoon-deep)] text-[var(--lagoon-deep)]"
                : "border-transparent text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
            }`}
          >
            Summary
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("metadata")}
            className={`border-b-2 px-4 py-3 text-sm font-medium transition ${
              activeTab === "metadata"
                ? "border-[var(--lagoon-deep)] text-[var(--lagoon-deep)]"
                : "border-transparent text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
            }`}
          >
            Custom metadata
          </button>
        </div>

        {/* Tab content */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === "summary" && (
            <div className="px-5 py-4">
              <dl className="space-y-4">
                {infoRows.map(({ label, value }) => (
                  <div key={label} className="flex flex-col gap-0.5">
                    <dt className="text-xs font-medium text-[var(--sea-ink-soft)]">{label}</dt>
                    <dd className="text-sm text-[var(--sea-ink)]">{value}</dd>
                  </div>
                ))}
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[var(--sea-ink-soft)]">Full URL</dt>
                  <dd>
                    <code className="block max-h-16 overflow-auto break-all rounded bg-[rgba(23,58,64,0.06)] px-3 py-2 text-xs text-[var(--sea-ink-soft)]">
                      {fullUrl || "—"}
                    </code>
                  </dd>
                </div>
              </dl>
            </div>
          )}
          {activeTab === "metadata" && (
            <div className="px-5 py-8 text-center">
              <p className="text-sm text-[var(--sea-ink-soft)]">No custom metadata</p>
              <p className="mt-1 text-xs text-[var(--sea-ink-soft)] opacity-80">
                Add custom metadata in a future update
              </p>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="border-t border-[var(--line)] p-4">
          <button
            onClick={() => onDelete(node.id, node.name)}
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
            Delete image
          </button>
        </div>
      </aside>
  );
}
