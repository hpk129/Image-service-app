type FolderFullModalProps = {
  existingThemes: ("light" | "dark")[];
  onReplace: (theme: "light" | "dark") => void;
  onCancel: () => void;
};

export function FolderFullModal({
  existingThemes,
  onReplace,
  onCancel,
}: FolderFullModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="island-shell w-full max-w-md rounded-2xl p-6 shadow-xl">
        <h2 className="mb-2 text-lg font-bold text-[var(--sea-ink)]">
          Folder already has two images
        </h2>
        <p className="mb-6 text-sm text-[var(--sea-ink-soft)]">
          There are already two images in this folder. What would you like to do?
        </p>
        <div className="flex flex-col gap-2">
          {existingThemes.includes("light") && (
            <button
              onClick={() => onReplace("light")}
              className="w-full rounded-lg bg-[rgba(79,184,178,0.14)] px-4 py-2.5 text-sm font-semibold text-[var(--lagoon-deep)] transition hover:bg-[rgba(79,184,178,0.24)]"
            >
              Replace light theme image
            </button>
          )}
          {existingThemes.includes("dark") && (
            <button
              onClick={() => onReplace("dark")}
              className="w-full rounded-lg bg-[rgba(79,184,178,0.14)] px-4 py-2.5 text-sm font-semibold text-[var(--lagoon-deep)] transition hover:bg-[rgba(79,184,178,0.24)]"
            >
              Replace dark theme image
            </button>
          )}
          <button
            onClick={onCancel}
            className="w-full rounded-lg px-4 py-2.5 text-sm text-[var(--sea-ink-soft)] transition hover:text-[var(--sea-ink)]"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
