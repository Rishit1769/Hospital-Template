import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type StaffRole = "admin" | "editor" | "front_desk";

/**
 * Returns the signed-in person's roles. If an administrator has invited their
 * email address and they hold no role yet, the invited role is granted first.
 */
export const claimStaffAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ email: string; roles: StaffRole[] }> => {
    const { data: userData, error: userError } = await context.supabase.auth.getUser();
    if (userError || !userData.user) throw new Error("Unauthorized");
    const user = userData.user;
    const email = (user.email ?? "").trim().toLowerCase();

    const own = await context.supabase.from("user_roles").select("role").eq("user_id", user.id);
    if (own.error) throw new Error("Could not read access");
    const roles = own.data.map((r) => r.role);

    if (email !== "" && user.email_confirmed_at) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const invite = await supabaseAdmin
        .from("staff_invites")
        .select("role")
        .eq("email", email)
        .maybeSingle();
      if (invite.data && !roles.includes(invite.data.role)) {
        const granted = await supabaseAdmin
          .from("user_roles")
          .upsert(
            { user_id: user.id, role: invite.data.role, email },
            { onConflict: "user_id,role" },
          );
        if (!granted.error) roles.push(invite.data.role);
      }
    }
    return { email, roles };
  });

const uploadInput = z.object({
  filename: z.string().min(1).max(200),
  contentType: z.string().regex(/^(image\/[a-z0-9.+-]+|video\/(mp4|webm))$/),
});

/** Gives a content editor a one-time upload slot in the website media library. */
export const createMediaUpload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => uploadInput.parse(d))
  .handler(async ({ data, context }): Promise<{ path: string; token: string }> => {
    const allowed = await context.supabase.rpc("is_content_editor");
    if (allowed.error || allowed.data !== true) throw new Error("Forbidden");

    const ext = (data.filename.split(".").pop() ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
    const base = data.filename
      .replace(/\.[^.]*$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60);
    const path = `uploads/${crypto.randomUUID().slice(0, 8)}-${base || "file"}${ext ? `.${ext}` : ""}`;

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const signed = await supabaseAdmin.storage.from("media").createSignedUploadUrl(path);
    if (signed.error) throw new Error("Could not prepare the upload");
    return { path, token: signed.data.token };
  });
