import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useState, useRef } from "react";
import { createFolder, getNodesByParent } from "../server/nodes";
import type { NodeItem } from "../server/types";
import { UploadModal } from "../components/UploadModal";
import { FolderCreateModal } from "../components/FolderCreateModal";
import { FolderFullModal } from "../components/FolderFullModal";
import { Toast } from "../components/Toast";
import { UploadDropdown } from "../components/UploadDropdown";
import { useUpload } from "../hooks/useUpload";

export const Route = createFileRoute("/")({
  loader: async () => {
    const rawNodes = await getNodesByParent({ data: { parentId: null } });
    const nodes = (rawNodes as unknown as NodeItem[]).map((node) => ({
      ...node,
      createdAt: (node.createdAt as unknown) instanceof Date ? (node.createdAt as unknown as Date).toISOString() : node.createdAt,
      updatedAt: (node.updatedAt as unknown) instanceof Date ? (node.updatedAt as unknown as Date).toISOString() : node.updatedAt,
    }));
    const files = nodes.filter((n) => n.type === "file");
    return { files };
  },
  component: HomePage,
});

function HomePage() {
  const { files } = Route.useLoaderData();
  const router = useRouter();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showFolderModal, setShowFolderModal] = useState(false);
  const {
    pendingFile,
    setPendingFile,
    defaultNameForUpload,
    defaultThemeForUpload,
    status,
    setStatus,
    message,
    setMessage,
    toastMessage,
    clearToast,
    folderFullState,
    handleFileSelect,
    handleUploadConfirm,
    handleCancelFolderFull,
    handleReplaceFromFull,
  } = useUpload({ currentFolderId: null, router, existingFiles: files ?? [] });

  async function handleCreateFolder(name: string) {
    try {
      await createFolder({
        data: { name, parentId: null },
      });
      setShowFolderModal(false);
      router.invalidate();
      navigate({ to: "/upload" });
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Failed to create folder");
    }
  }

  return (
    <main className="page-wrap px-4 pb-8 pt-14">
      <section className="island-shell rise-in relative rounded-[2rem] px-6 py-10 sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2rem]">
          <div className="absolute -left-20 -top-24 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(79,184,178,0.32),transparent_66%)]" />
          <div className="absolute -bottom-20 -right-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(47,106,74,0.18),transparent_66%)]" />
        </div>
        <p className="island-kicker mb-3">Image Service</p>
        <h1 className="display-title mb-5 max-w-3xl text-4xl leading-[1.02] font-bold tracking-tight text-[var(--sea-ink)] sm:text-6xl">
          Upload, organize, and serve your images.
        </h1>
        <p className="mb-8 max-w-2xl text-base text-[var(--sea-ink-soft)] sm:text-lg">
          Store images in folders, choose light or dark themes, and get shareable
          URLs instantly. Simple and fast.
        </p>
        <div className="flex flex-wrap gap-3">
          <UploadDropdown
            fileInputRef={fileInputRef}
            onSelectFolder={() => setShowFolderModal(true)}
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
          <Link
            to="/upload"
            className="rounded-full border border-[rgba(23,58,64,0.2)] bg-white/50 px-5 py-2.5 text-sm font-semibold text-[var(--sea-ink)] no-underline transition hover:-translate-y-0.5 hover:border-[rgba(23,58,64,0.35)]"
          >
            Browse files
          </Link>
        </div>
        {status !== "idle" && (
          <p
            className={`mt-4 text-sm font-medium ${
              status === "uploading"
                ? "text-yellow-600"
                : status === "done"
                  ? "text-green-600"
                  : "text-red-600"
            }`}
          >
            {message}
          </p>
        )}
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          ["Organize", "Create folders and structure your images your way."],
          ["Themes", "Tag images as light or dark for flexible serving."],
          ["Share", "Copy URLs and use them anywhere—CDN-ready."],
        ].map(([title, desc], index) => (
          <article
            key={title}
            className="island-shell feature-card rise-in rounded-2xl p-5"
            style={{ animationDelay: `${index * 90 + 80}ms` }}
          >
            <h2 className="mb-2 text-base font-semibold text-[var(--sea-ink)]">
              {title}
            </h2>
            <p className="m-0 text-sm text-[var(--sea-ink-soft)]">{desc}</p>
          </article>
        ))}
      </section>

      {showFolderModal && (
        <FolderCreateModal
          onConfirm={handleCreateFolder}
          onCancel={() => setShowFolderModal(false)}
        />
      )}
      {folderFullState && (
        <FolderFullModal
          existingThemes={[...new Set(folderFullState.existingFiles.map((f) => f.theme as "light" | "dark"))]}
          onReplace={handleReplaceFromFull}
          onCancel={handleCancelFolderFull}
        />
      )}
      {pendingFile && (
        <UploadModal
          key={`${pendingFile.name}-${defaultNameForUpload ?? "none"}`}
          file={pendingFile}
          defaultName={defaultNameForUpload}
          defaultTheme={defaultThemeForUpload}
          onConfirm={handleUploadConfirm}
          onCancel={() => setPendingFile(null)}
        />
      )}
      {toastMessage && (
        <Toast message={toastMessage} onDismiss={clearToast} />
      )}
    </main>
  );
}
