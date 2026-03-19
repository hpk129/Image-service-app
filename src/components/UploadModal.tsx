import { useState, useEffect } from "react";

type UploadModalProps = {
  file: File;
  defaultName?: string;
  defaultTheme?: "light" | "dark";
  onConfirm: (name: string, theme: "light" | "dark", replaceExisting?: boolean) => void | Promise<{ needsReplaceConfirm?: boolean } | void>;
  onCancel: () => void;
};

export function UploadModal({ file, defaultName, defaultTheme, onConfirm, onCancel }: UploadModalProps) {
  const ext = file.name.includes(".")
    ? file.name.substring(file.name.lastIndexOf("."))
    : "";
  const fallbackName = file.name.replace(/\.[^.]+$/, "");
  const initialName = defaultName ?? fallbackName;

  const [name, setName] = useState(initialName);
  const [theme, setTheme] = useState<"light" | "dark">(defaultTheme ?? "light");
  const [showReplaceConfirm, setShowReplaceConfirm] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [file]);

  useEffect(() => {
    setName(initialName);
    if (defaultTheme != null) setTheme(defaultTheme);
  }, [initialName, defaultTheme]);

  async function handleConfirm(replaceExisting?: boolean) {
    if (!name.trim()) return;
    const result = await onConfirm(`${name.trim()}${ext}`, theme, replaceExisting);
    if (result?.needsReplaceConfirm) {
      setShowReplaceConfirm(true);
    }
  }

  function handleReplaceConfirm() {
    setShowReplaceConfirm(false);
    void handleConfirm(true);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="island-shell w-full max-w-md rounded-2xl p-6 shadow-xl">
        <h2 className="mb-4 text-lg font-bold text-[var(--sea-ink)]">Upload File</h2>

        {previewUrl && (
          <img
            src={previewUrl}
            alt="Preview"
            className="mb-4 h-40 w-full rounded-lg object-cover"
          />
        )}

        <label className="mb-1 block text-xs font-semibold text-[var(--sea-ink-soft)]">
          File Name
        </label>
        <div className="mb-4 flex items-center gap-1">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleConfirm()}
            className="flex-1 rounded-lg border border-[rgba(23,58,64,0.2)] bg-white/50 px-3 py-2 text-sm text-[var(--sea-ink)] outline-none focus:border-[rgba(50,143,151,0.5)]"
            autoFocus
          />
          <span className="text-sm text-[var(--sea-ink-soft)]">{ext}</span>
        </div>

        <label className="mb-1 block text-xs font-semibold text-[var(--sea-ink-soft)]">
          Theme
        </label>
        <select
          value={theme}
          onChange={(e) => setTheme(e.target.value as "light" | "dark")}
          className="mb-6 w-full rounded-lg border border-[rgba(23,58,64,0.2)] bg-white/50 px-3 py-2 text-sm font-semibold text-[var(--sea-ink)] outline-none focus:border-[rgba(50,143,151,0.5)]"
        >
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>

        {showReplaceConfirm ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50/80 p-4 dark:border-amber-800 dark:bg-amber-950/50">
            <p className="mb-3 text-sm text-[var(--sea-ink)]">
              A file with this name and theme already exists. Replace it?
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowReplaceConfirm(false)}
                className="rounded-lg px-4 py-2 text-sm text-[var(--sea-ink-soft)] transition hover:text-[var(--sea-ink)]"
              >
                Cancel
              </button>
              <button
                onClick={handleReplaceConfirm}
                className="rounded-lg bg-[rgba(79,184,178,0.14)] px-5 py-2 text-sm font-semibold text-[var(--lagoon-deep)] transition hover:bg-[rgba(79,184,178,0.24)]"
              >
                Replace
              </button>
            </div>
          </div>
        ) : (
          <div className="flex justify-end gap-2">
            <button
              onClick={onCancel}
              className="rounded-lg px-4 py-2 text-sm text-[var(--sea-ink-soft)] transition hover:text-[var(--sea-ink)]"
            >
              Cancel
            </button>
            <button
              onClick={() => void handleConfirm()}
              disabled={!name.trim()}
              className="rounded-lg bg-[rgba(79,184,178,0.14)] px-5 py-2 text-sm font-semibold text-[var(--lagoon-deep)] transition hover:bg-[rgba(79,184,178,0.24)] disabled:opacity-40"
            >
              Upload
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
