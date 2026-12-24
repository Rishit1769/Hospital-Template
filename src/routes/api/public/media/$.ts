import { createFileRoute } from "@tanstack/react-router";

// Serves website media uploaded by staff from the local media library.
// The library holds only public website media.
export const Route = createFileRoute("/api/public/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const upath = params._splat ?? "";
        if (!/^uploads\/[a-z0-9][a-z0-9._-]{0,120}$/.test(upath) || upath.includes("..")) {
          return new Response("Not found", { status: 404 });
        }
        const path = await import("node:path");
        const fs = await import("node:fs/promises");
        const mediaDir = process.env["MEDIA_DIR"] || path.join(process.cwd(), "data", "media");
        const target = path.join(mediaDir, upath);
        try {
          const stat = await fs.stat(target);
          if (!stat.isFile()) return new Response("Not found", { status: 404 });
          const bytes = await fs.readFile(target);
          const ext = path.extname(target).toLowerCase();
          const types: Record<string, string> = {
            ".jpg": "image/jpeg",
            ".jpeg": "image/jpeg",
            ".png": "image/png",
            ".webp": "image/webp",
            ".gif": "image/gif",
            ".svg": "image/svg+xml",
            ".mp4": "video/mp4",
            ".webm": "video/webm",
          };
          return new Response(bytes, {
            status: 200,
            headers: {
              "content-type": types[ext] ?? "application/octet-stream",
              "content-length": String(stat.size),
              "cache-control": "public, max-age=1800",
            },
          });
        } catch {
          return new Response("Not found", { status: 404 });
        }
      },
    },
  },
});
