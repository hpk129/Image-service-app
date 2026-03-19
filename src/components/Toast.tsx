type ToastProps = {
  message: string;
  type?: "error" | "success";
  onDismiss?: () => void;
};

export function Toast({ message, type = "error", onDismiss }: ToastProps) {
  return (
    <div
      role="alert"
      className={`fixed bottom-6 left-1/2 z-[100] -translate-x-1/2 rounded-lg px-4 py-3 shadow-lg ${
        type === "error"
          ? "bg-red-600 text-white"
          : "bg-green-600 text-white"
      }`}
    >
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium">{message}</span>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="shrink-0 rounded p-1 opacity-80 transition hover:opacity-100"
            aria-label="Dismiss"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
