import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export type StaffRole = "admin" | "editor" | "front_desk";

/** Returns the signed-in staff member's email and role (from the session cookie). */
export const claimStaffAccess = createServerFn({ method: "POST" }).handler(
  async (): Promise<{ email: string; roles: StaffRole[] }> => {
    const { getRequest } = await import("@tanstack/react-start/server");
    const { getStaffFromRequest } = await import("./session.server");
    const request = getRequest();
    const staff = request ? await getStaffFromRequest(request) : null;
    if (!staff) throw new Error("Unauthorized");
    return { email: staff.email, roles: [staff.role] };
  },
);

const uploadInput = z.object({
  filename: z.string().min(1).max(200),
  contentType: z.string().regex(/^(image\/[a-z0-9.+-]+|video\/(mp4|webm))$/),
});

/** Prepares a destination path for a staff media upload. */
export const createMediaUpload = createServerFn({ method: "POST" })
  .inputValidator((d) => uploadInput.parse(d))
  .handler(async ({ data }): Promise<{ path: string; token: string }> => {
    const { getRequest } = await import("@tanstack/react-start/server");
    const { getStaffFromRequest } = await import("./session.server");
    const request = getRequest();
    const staff = request ? await getStaffFromRequest(request) : null;
    if (!staff || (staff.role !== "admin" && staff.role !== "editor")) throw new Error("Forbidden");

    const ext = (data.filename.split(".").pop() ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
    const base = data.filename
      .replace(/\.[^.]*$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60);
    const path = `uploads/${crypto.randomUUID().slice(0, 8)}-${base || "file"}${ext ? `.${ext}` : ""}`;
    return { path, token: "local" };
  });
