import { createFileRoute } from "@tanstack/react-router";
import { resolvePathToNode } from "../../server/utils/node-helpers";
import { getFromS3 } from "../../lib/s3";

export const Route = createFileRoute("/images/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const splat = (params as Record<string, string>)._splat ?? "";
        const segments = splat.split("/").filter(Boolean);

        if (segments.length === 0) {
          return new Response("No image path provided", { status: 400 });
        }

        let theme = "light";
        let pathSegments = segments;

        if (segments[0] === "light" || segments[0] === "dark") {
          theme = segments[0];
          pathSegments = segments.slice(1);
        }

        if (pathSegments.length === 0) {
          return new Response("No image path provided", { status: 400 });
        }

        const node = await resolvePathToNode(pathSegments, theme);

        if (!node || !node.storageKey || !node.mimeType) {
          return new Response("Image not found", { status: 404 });
        }

        try {
          const response = await getFromS3(node.storageKey);
          const bytes = await response.Body?.transformToByteArray();

          if (!bytes) {
            return new Response("Failed to fetch image", { status: 500 });
          }

          return new Response(bytes.buffer as ArrayBuffer, {
            headers: {
              "Content-Type": node.mimeType,
              "Cache-Control": "public, max-age=31536000, immutable",
            },
          });
        } catch (err) {
          console.error("[images splat] Failed to fetch from S3:", err);
          return new Response("Failed to fetch image", { status: 500 });
        }
      },
    },
  },
});
