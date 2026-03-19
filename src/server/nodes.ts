import { createServerFn } from "@tanstack/react-start";
import { prisma } from "../lib/db";
import { uploadToS3, deleteFromS3 } from "../lib/s3";
import { buildFolderPath, collectFileDescendants } from "./utils/node-helpers";


export const uploadFile = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => {
    if (!(data instanceof FormData)) throw new Error("Expected FormData");

    const file = data.get("file");
    if (!(file instanceof File)) throw new Error("No file provided");

    if (!file.type.startsWith("image/")) {
      throw new Error("Unsupported type");
    }

    const parentId = data.get("parentId")?.toString() || null;
    const theme = data.get("theme")?.toString() || "light";

    return { file, parentId, theme };
  })
  .handler(async ({ data: { file, parentId, theme } }) => {
    let depth = 0;

    if (parentId) {
      const parent = await prisma.node.findUnique({ where: { id: parentId } });
      if (!parent) throw new Error("Parent folder not found");
      depth = parent.depth + 1;
    }

    const folderPath = await buildFolderPath(parentId);

    // build the storage key for the file
    const storageKey = folderPath
      ? `${folderPath}/${theme}/${file.name}`
      : `${theme}/${file.name}`; // root level uploads

    const arrayBuffer = await file.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);

    // upload the file to S3
    await uploadToS3(storageKey, buffer, file.type);

    // create the node in the database
    const node = await prisma.node.create({
      data: {
        name: file.name,
        type: "file",
        parentId,
        storageKey,
        mimeType: file.type,
        sizeBytes: BigInt(file.size),
        depth,
        theme,
      },
    });

    return {
      nodeId: node.id,
      name: node.name,
      storageKey,
    };
  });

  // get all the nodes by parent
export const getNodesByParent = createServerFn({ method: "GET" })
  .inputValidator((data: { parentId: string | null }) => data)
  .handler(async ({ data }) => {
    const nodes = await prisma.node.findMany({
      where: {
        parentId: data.parentId,
        deletedAt: null,
      },
      orderBy: [
        { type: "asc" },
        { name: "asc" },
      ],
    });

    return nodes.map((node) => ({
      ...node,
      sizeBytes: node.sizeBytes ? Number(node.sizeBytes) : null,
    }));
  });

export const createFolder = createServerFn({ method: "POST" })
  .inputValidator((data: { name: string; parentId: string | null }) => data)
  .handler(async ({ data }) => {
    let depth = 0;

    if (data.parentId) {
      const parent = await prisma.node.findUnique({ where: { id: data.parentId } });
      if (!parent) throw new Error("Parent folder not found");
      depth = parent.depth + 1;
    }

    const folder = await prisma.node.create({
      data: {
        name: data.name,
        type: "folder",
        parentId: data.parentId,
        depth,
      },
    });

    return { folderId: folder.id, name: folder.name };
  });

export const deleteNode = createServerFn({ method: "POST" })
  .inputValidator((data: { nodeId: string }) => data)
  .handler(async ({ data }) => {
    const node = await prisma.node.findUnique({ where: { id: data.nodeId } });
    if (!node) throw new Error("Node not found");

    if (node.type === "file") {
      if (node.storageKey) {
        await deleteFromS3(node.storageKey);
      }
      await prisma.node.delete({ where: { id: node.id } });
    } else {
      const descendants = await collectFileDescendants(node.id);
      for (const desc of descendants) {
        if (desc.storageKey) {
          await deleteFromS3(desc.storageKey);
        }
      }
      // Cascade delete handles children in DB
      await prisma.node.delete({ where: { id: node.id } });
    }

    return { deleted: true };
  });

  // get folder details including file/folder counts
export const getFolderDetails = createServerFn({ method: "GET" })
  .inputValidator((data: { folderId: string }) => data)
  .handler(async ({ data }) => {
    const folder = await prisma.node.findUnique({
      where: { id: data.folderId, type: "folder", deletedAt: null },
    });
    if (!folder) return null;

    const [fileCount, folderCount] = await Promise.all([
      prisma.node.count({
        where: { parentId: data.folderId, type: "file", deletedAt: null },
      }),
      prisma.node.count({
        where: { parentId: data.folderId, type: "folder", deletedAt: null },
      }),
    ]);

    return {
      id: folder.id,
      name: folder.name,
      createdAt: folder.createdAt.toISOString(),
      updatedAt: folder.updatedAt.toISOString(),
      fileCount,
      folderCount,
    };
  });

  // builds breadcrumb path by walking up the parent chain
export const getNodePath = createServerFn({ method: "GET" })
  .inputValidator((data: { nodeId: string }) => data)
  .handler(async ({ data }) => {
    const path: { id: string; name: string }[] = [];
    let currentId: string | null = data.nodeId;

    while (currentId) {
      const found: { id: string; name: string; parentId: string | null } | null =
        await prisma.node.findUnique({
          where: { id: currentId },
          select: { id: true, name: true, parentId: true },
        });

      if (!found) break;
      path.unshift({ id: found.id, name: found.name });
      currentId = found.parentId;
    }

    return path;
  });
