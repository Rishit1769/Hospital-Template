import { createFileRoute } from "@tanstack/react-router";

const PATH_PATTERN = /^uploads\/[a-z0-9][a-z0-9._-]{0,120}$/;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export const Route = createFileRoute("/api/admin/upload")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { getStaffFromRequest } = await import("@/lib/session.server");
        const { getSql } = await import("@/lib/db.server");
        const path = await import("node:path");
        const fs = await import("node:fs/promises");

        const staff = await getStaffFromRequest(request);
        if (!staff) return json({ error: "Unauthorized" }, 401);
        if (staff.role !== "admin" && staff.role !== "editor") {
          return json({ error: "You do not have permission to upload media." }, 403);
        }

        let form: FormData;
        try {
          form = await request.formData();
        } catch {
          return json({ error: "Invalid upload." }, 400);
        }
        const slotPath = String(form.get("path") ?? "");
        const file = form.get("file");
        if (!PATH_PATTERN.test(slotPath)) return json({ error: "Invalid upload path." }, 400);
        if (!(file instanceof File)) return json({ error: "No file was provided." }, 400);

        const contentType = file.type || "application/octet-stream";
        const isImage = /^image\/[a-z0-9.+-]+$/.test(contentType);
        const isVideo = /^video\/(mp4|webm)$/.test(contentType);
        if (!isImage && !isVideo)
          return json({ error: "Only images and MP4/WebM videos can be uploaded." }, 400);
        const limitMb = isVideo ? 50 : 8;
        if (file.size > limitMb * 1024 * 1024) {
          return json({ error: `That file is too large. The limit is ${limitMb} MB.` }, 400);
        }

        const mediaDir = process.env["MEDIA_DIR"] || path.join(process.cwd(), "data", "media");
        const target = path.join(mediaDir, slotPath);
        await fs.mkdir(path.dirname(target), { recursive: true });
        const bytes = new Uint8Array(await file.arrayBuffer());
        await fs.writeFile(target, bytes);

        await getSql()`
          insert into media_files (path, content_type, size_bytes, uploaded_by)
          values (${slotPath}, ${contentType}, ${file.size}, ${staff.email})
          on conflict (path) do update set
            content_type = excluded.content_type,
            size_bytes = excluded.size_bytes,
            uploaded_by = excluded.uploaded_by
        `;

        return json({ ok: true, path: slotPath, url: `/api/public/media/${slotPath}` });
      },
    },
  },
});
