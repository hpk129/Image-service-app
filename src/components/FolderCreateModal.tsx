import { useState } from "react";

type FolderCreateModalProps = {
  onConfirm: (name: string) => void;
  onCancel: () => void;
};

export function FolderCreateModal({ onConfirm, onCancel }: FolderCreateModalProps) {
  const [name, setName] = useState("");

  function handleConfirm() {
    if (!name.trim()) return;
    onConfirm(name.trim());
    setName("");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="island-shell w-full max-w-md rounded-2xl p-6 shadow-xl">
        <h2 className="mb-4 text-lg font-bold text-[var(--sea-ink)]">New Folder</h2>

        <label className="mb-1 block text-xs font-semibold text-[var(--sea-ink-soft)]">
          Folder Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleConfirm()}
          placeholder="Enter folder name"
          className="mb-6 w-full rounded-lg border border-[rgba(23,58,64,0.2)] bg-white/50 px-3 py-2 text-sm text-[var(--sea-ink)] outline-none focus:border-[rgba(50,143,151,0.5)]"
          autoFocus
        />

        <div className="flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="rounded-lg px-4 py-2 text-sm text-[var(--sea-ink-soft)] transition hover:text-[var(--sea-ink)]"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={!name.trim()}
            className="rounded-lg bg-[rgba(79,184,178,0.14)] px-5 py-2 text-sm font-semibold text-[var(--lagoon-deep)] transition hover:bg-[rgba(79,184,178,0.24)] disabled:opacity-40"
          >
            Create
          </button>
        </div>
      </div>
    </div>
  );
}
