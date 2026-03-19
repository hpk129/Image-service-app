import { prisma } from "../../lib/db";

// builds the folder path by walking up the parent chain
export async function buildFolderPath(parentId: string | null): Promise<string> {
  const segments: string[] = [];
  let currentId = parentId;

  while (currentId) {
    const node = await prisma.node.findUnique({
      where: { id: currentId },
      select: { name: true, parentId: true },
    });
    if (!node) break;
    // add the node name to the segments array in front of the array
    // this will result in the path being built in the correct order
    segments.unshift(node.name);
    currentId = node.parentId;
  }

  return segments.join("/");
}

// resolves the path to a node , it returns the node object if found , otherwise returns null
export async function resolvePathToNode(
  pathSegments: string[],
  theme: string,
) {
  let parentId: string | null = null;

  const folderSegments = pathSegments.slice(0, -1);
  const fileName = pathSegments[pathSegments.length - 1];

  for (const segment of folderSegments) {
    const folder: { id: string } | null = await prisma.node.findFirst({
      where: { name: segment, parentId, deletedAt: null, type: "folder" },
      select: { id: true },
    });
    if (!folder) return null;
    parentId = folder.id;
  }

  return prisma.node.findFirst({
    where: { name: fileName, parentId, deletedAt: null, theme },
  });
}

//This function finds every file nested inside a folder, no matter how deep. 
// It's used by deleteNode — when you delete a folder, it needs to know all the files inside it so it can delete them from S3.
export async function collectFileDescendants(
  folderId: string,
): Promise<{ id: string; storageKey: string | null }[]> {
  // find all the children of the folder
  const children = await prisma.node.findMany({
    where: { parentId: folderId, deletedAt: null },
    select: { id: true, type: true, storageKey: true },
  });

  // initialize an empty array to store the files
  const files: { id: string; storageKey: string | null }[] = [];

  // iterate over the children and recursively collect the files
  for (const child of children) {
    if (child.type === "file") {
      files.push({ id: child.id, storageKey: child.storageKey });
    } else {
      const nested = await collectFileDescendants(child.id); 
      files.push(...nested);
    }
  }

  return files;
}
