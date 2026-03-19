import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";

type UploadDropdownProps = {
  onSelectFolder: () => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
};

export function UploadDropdown({
  onSelectFolder,
  fileInputRef,
}: UploadDropdownProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setPosition({ top: rect.bottom + 4, left: rect.left });
    } else {
      setPosition(null);
    }
  }, [open]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        open &&
        !buttonRef.current?.contains(target) &&
        !dropdownRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  function handleFileClick() {
    setOpen(false);
    fileInputRef.current?.click();
  }

  function handleFolderClick() {
    setOpen(false);
    onSelectFolder();
  }

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-2 rounded-full border border-[rgba(50,143,151,0.3)] bg-[rgba(79,184,178,0.14)] px-5 py-2.5 text-sm font-semibold text-[var(--lagoon-deep)] transition hover:-translate-y-0.5 hover:bg-[rgba(79,184,178,0.24)]"
      >
        Upload
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={`transition ${open ? "rotate-180" : ""}`}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open &&
        position &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={dropdownRef}
            className="fixed z-[9999] min-w-[160px] rounded-xl border border-[var(--line)] bg-[var(--surface-strong)] py-1 shadow-lg"
            style={{
              top: position.top,
              left: position.left,
            }}
          >
            <button
              type="button"
              onClick={handleFileClick}
              className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm font-medium text-[var(--sea-ink)] transition hover:bg-[rgba(23,58,64,0.06)]"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              File
            </button>
            <button
              type="button"
              onClick={handleFolderClick}
              className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm font-medium text-[var(--sea-ink)] transition hover:bg-[rgba(23,58,64,0.06)]"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
              </svg>
              Folder
            </button>
          </div>,
          document.body
        )}
    </div>
  );
}
