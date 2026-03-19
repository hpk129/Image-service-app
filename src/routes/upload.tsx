import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { useState, useRef } from "react";
import {
  getNodesByParent,
  createFolder,
  getNodePath,
  getFolderDetails,
  deleteNode,
} from "../server/nodes";
import type { NodeItem } from "../server/types";
import { UploadModal } from "../components/UploadModal";
import { FolderCreateModal } from "../components/FolderCreateModal";
import { FolderFullModal } from "../components/FolderFullModal";
import { Toast } from "../components/Toast";
import { UploadDropdown } from "../components/UploadDropdown";
import { BreadcrumbNav } from "../components/BreadcrumbNav";
import { FolderCard } from "../components/FolderCard";
import { FileCard } from "../components/FileCard";
import { ViewToggle } from "../components/ViewToggle";
import { ImageDetailSheet } from "../components/ImageDetailSheet";
import { FolderDetailSheet } from "../components/FolderDetailSheet";
import { useUpload } from "../hooks/useUpload";

type SearchParams = {
  folderId?: string;
};

export const Route = createFileRoute("/upload")({
  validateSearch: (search: Record<string, unknown>): SearchParams => ({
    folderId: typeof search.folderId === "string" ? search.folderId : undefined,
  }),
  loaderDeps: ({ search }) => ({ folderId: search.folderId ?? null }),
  loader: async ({ deps }) => {
    const [rawNodes, breadcrumbs, folderDetails] = await Promise.all([
      getNodesByParent({ data: { parentId: deps.folderId } }),
      deps.folderId
        ? getNodePath({ data: { nodeId: deps.folderId } })
        : Promise.resolve([]),
      deps.folderId
        ? getFolderDetails({ data: { folderId: deps.folderId } })
        : Promise.resolve(null),
    ]);

    const folderPath = breadcrumbs.map((b) => b.name).join("/");

    const nodes: NodeItem[] = (rawNodes as unknown as NodeItem[]).map((node) => {
      const base: NodeItem = {
        ...node,
        createdAt: (node.createdAt as unknown) instanceof Date ? (node.createdAt as unknown as Date).toISOString() : node.createdAt,
        updatedAt: (node.updatedAt as unknown) instanceof Date ? (node.updatedAt as unknown as Date).toISOString() : node.updatedAt,
      };
      if (node.type === "file" && node.mimeType?.startsWith("image/")) {
        const pathParts = [node.theme, folderPath, node.name].filter(Boolean);
        return { ...base, imagePath: `/images/${pathParts.join("/")}` };
      }
      return base;
    });

    return { nodes, breadcrumbs, folderDetails };
  },
  component: UploadPage,
});

function UploadPage() {
  const { nodes, breadcrumbs, folderDetails } = Route.useLoaderData();
  const { folderId } = Route.useSearch();
  const navigate = useNavigate();
  const router = useRouter();
  const currentFolderId = folderId ?? null;
  const folders = (nodes ?? []).filter((n) => n.type === "folder");
  const files = (nodes ?? []).filter((n) => n.type === "file");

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
  } = useUpload({ currentFolderId, router, existingFiles: files });

  const [showFolderModal, setShowFolderModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedFolderUrl, setCopiedFolderUrl] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedImage, setSelectedImage] = useState<NodeItem | null>(null);
  const [folderPanelClosed, setFolderPanelClosed] = useState(false);

  async function copyImageUrl(imagePath: string) {
    const url = `${window.location.origin}${imagePath}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(imagePath);
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      setStatus("error");
      setMessage("Failed to copy — try selecting the URL manually");
    }
  }

  async function copyFolderUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedFolderUrl(url);
      setTimeout(() => setCopiedFolderUrl(null), 2500);
    } catch {
      setStatus("error");
      setMessage("Failed to copy — try selecting the URL manually");
    }
  }

  async function handleDelete(nodeId: string, nodeName: string) {
    if (!confirm(`Delete "${nodeName}"? This cannot be undone.`)) return;

    try {
      await deleteNode({ data: { nodeId } });
      if (selectedImage?.id === nodeId) setSelectedImage(null);
      if (currentFolderId === nodeId) {
        navigateToRoot();
        setFolderPanelClosed(false);
      }
      router.invalidate();
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Delete failed");
    }
  }

  function navigateToFolder(id: string) {
    setSelectedImage(null);
    setFolderPanelClosed(false);
    navigate({ to: "/upload", search: { folderId: id } });
  }

  function navigateToRoot() {
    setSelectedImage(null);
    navigate({ to: "/upload", search: {} });
  }

  async function handleCreateFolder(name: string) {
    try {
      await createFolder({
        data: { name, parentId: currentFolderId },
      });
      setShowFolderModal(false);
      router.invalidate();
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Failed to create folder");
    }
  }

  const sheetOpen = !!(selectedImage || (currentFolderId && folderDetails && !folderPanelClosed));

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)]">
      <main className="flex min-w-0 flex-1 flex-col">
        {/* Toolbar - inside main so it shifts left when side sheet opens */}
        <div className="sticky top-14 z-30 -mt-4 flex flex-shrink-0 flex-wrap items-center justify-between gap-3 bg-transparent px-3 py-2 sm:px-4">
          <BreadcrumbNav
            breadcrumbs={breadcrumbs ?? []}
            currentFolderId={currentFolderId}
            onNavigateToFolder={navigateToFolder}
            onNavigateToRoot={navigateToRoot}
          />
          <div className="ml-auto flex shrink-0 items-center gap-2">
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
            <ViewToggle view={viewMode} onViewChange={setViewMode} />
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div
            className={`max-w-[1080px] px-3 pb-8 pt-4 transition-all duration-300 ease-in-out sm:px-4 ${
              sheetOpen ? "mr-auto" : "mx-auto"
            }`}
          >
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

          {/* Folders section */}
          {folders.length > 0 && (
            <section className="mt-6">
              <h3 className="mb-3 text-sm font-bold text-[var(--sea-ink)]">
                Folders
              </h3>
              <div
                className={
                  viewMode === "list"
                    ? "flex flex-col gap-2"
                    : "grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
                }
              >
                {folders.map((folder) => (
                  <FolderCard
                    key={folder.id}
                    folder={folder}
                    view={viewMode}
                    onNavigate={navigateToFolder}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Files section */}
          {files.length > 0 && (
            <section className={folders.length > 0 ? "mt-8" : "mt-6"}>
              <h3 className="mb-3 text-sm font-bold text-[var(--sea-ink)]">
                Files
              </h3>
              <div
                className={
                  viewMode === "list"
                    ? "flex flex-col gap-1"
                    : "grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
                }
              >
                {files.map((file) => (
                  <FileCard
                    key={file.id}
                    node={file}
                    view={viewMode}
                    onDelete={handleDelete}
                    onCopyUrl={copyImageUrl}
                    onSelect={(n) => setSelectedImage(n)}
                    copiedId={copiedId}
                  />
                ))}
              </div>
            </section>
          )}

          {folders.length === 0 && files.length === 0 && (
            <div className="mt-12 flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-[rgba(79,184,178,0.12)]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="40"
                  height="40"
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
              <p className="mb-1 text-base font-medium text-[var(--sea-ink)]">
                No files yet
              </p>
              <p className="text-sm text-[var(--sea-ink-soft)]">
                Use the Upload button above to add files or create a folder
              </p>
            </div>
          )}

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
          onCancel={() => {
            setPendingFile(null);
          }}
        />
      )}
      {toastMessage && (
        <Toast message={toastMessage} onDismiss={clearToast} />
      )}

          </div>
        </div>
      </main>
      {selectedImage && (
        <ImageDetailSheet
          node={selectedImage}
          onClose={() => setSelectedImage(null)}
          onDelete={handleDelete}
          onCopyUrl={copyImageUrl}
          copiedId={copiedId}
        />
      )}
      {!selectedImage && currentFolderId && folderDetails && !folderPanelClosed && (
        <FolderDetailSheet
          folder={folderDetails}
          onClose={() => setFolderPanelClosed(true)}
          onDelete={handleDelete}
          onCopyUrl={copyFolderUrl}
          copiedUrl={copiedFolderUrl}
        />
      )}
    </div>
  );
}
