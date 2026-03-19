import { useState } from "react";
import { uploadFile, deleteNode } from "../server/nodes";
import type { NodeItem, ReplaceInfo, UploadStatus, UseUploadOptions } from "../server/types";

export type FolderFullState = {
  file: File;
  existingFiles: NodeItem[];
};

export function useUpload({ currentFolderId, router, existingFiles = [] }: UseUploadOptions) {
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [message, setMessage] = useState("");
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [replaceInfo, setReplaceInfo] = useState<ReplaceInfo | null>(null);
  const [folderFullState, setFolderFullState] = useState<FolderFullState | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  function showToast(msg: string) {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    if (!file.type.startsWith("image/")) {
      showToast("Unsupported type");
      return;
    }

    const files = existingFiles.filter((n) => n.type === "file");
    if (files.length >= 2) {
      setFolderFullState({ file, existingFiles: files });
      return;
    }

    setReplaceInfo(null);
    setPendingFile(file);
  }

  function handleCancelFolderFull() {
    setFolderFullState(null);
  }

  async function handleReplaceFromFull(theme: "light" | "dark") {
    if (!folderFullState) return;
    const { file, existingFiles } = folderFullState;
    const toReplace = existingFiles.find((f) => f.theme === theme);
    if (!toReplace) return;

    try {
      await deleteNode({ data: { nodeId: toReplace.id } });
      router.invalidate();
      const nameWithoutExt = toReplace.name.replace(/\.[^.]+$/, "");
      setReplaceInfo({ theme, defaultName: nameWithoutExt });
      setPendingFile(file);
      setFolderFullState(null);
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Failed to delete");
      setFolderFullState(null);
    }
  }

  async function handleUploadConfirm(
    finalName: string,
    theme: "light" | "dark",
    replaceExisting?: boolean
  ) {
    if (!pendingFile) return;

    const existing = existingFiles.find(
      (f) => f.type === "file" && f.name === finalName && f.theme === theme
    );

    if (existing && !replaceExisting) {
      return { needsReplaceConfirm: true } as const;
    }

    if (existing && replaceExisting) {
      try {
        await deleteNode({ data: { nodeId: existing.id } });
        router.invalidate();
      } catch (err) {
        setStatus("error");
        setMessage(err instanceof Error ? err.message : "Failed to replace");
        setPendingFile(null);
        setReplaceInfo(null);
        return;
      }
    }

    const renamedFile = new File([pendingFile], finalName, {
      type: pendingFile.type,
    });

    setPendingFile(null);
    setReplaceInfo(null);

    try {
      setStatus("uploading");
      setMessage(`Uploading ${finalName}...`);

      const formData = new FormData();
      formData.append("file", renamedFile);
      formData.append("theme", theme);
      if (currentFolderId) formData.append("parentId", currentFolderId);

      await uploadFile({ data: formData });

      setStatus("done");
      setMessage(`${finalName} uploaded successfully!`);
      setTimeout(() => setStatus("idle"), 3000);

      router.invalidate();
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Upload failed");
    }
  }

  const wrappedSetPendingFile = (f: File | null) => {
    setPendingFile(f);
    if (!f) setReplaceInfo(null);
  };

  const fileList = existingFiles.filter((n) => n.type === "file");
  const defaultNameForUpload =
    replaceInfo?.defaultName ?? (fileList.length === 1 ? fileList[0].name.replace(/\.[^.]+$/, "") : undefined);
  const defaultThemeForUpload = replaceInfo?.theme;

  return {
    pendingFile,
    setPendingFile: wrappedSetPendingFile,
    replaceInfo,
    defaultNameForUpload,
    defaultThemeForUpload,
    status,
    setStatus,
    message,
    setMessage,
    toastMessage,
    showToast,
    clearToast: () => setToastMessage(null),
    folderFullState,
    handleFileSelect,
    handleUploadConfirm,
    handleCancelFolderFull,
    handleReplaceFromFull,
  };
}
