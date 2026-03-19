export type NodeItem = {
  id: string;
  name: string;
  type: "file" | "folder";
  storageKey: string | null;
  mimeType: string | null;
  sizeBytes: number | null;
  theme: string;
  imagePath?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type FolderDetails = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  fileCount: number;
  folderCount: number;
};

export type Breadcrumb = {
  id: string;
  name: string;
};

export type UploadStatus = "idle" | "uploading" | "done" | "error";

export type UseUploadOptions = {
  currentFolderId: string | null;
  router: { invalidate: () => void };
  existingFiles?: NodeItem[];
};

export type ReplaceInfo = {
  theme: "light" | "dark";
  defaultName: string;
};
