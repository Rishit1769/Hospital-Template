import { createFileRoute } from "@tanstack/react-router";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

const ROLES = ["admin", "editor", "front_desk"] as const;

export const Route = createFileRoute("/api/admin/staff")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { getStaffFromRequest } = await import("@/lib/session.server");
        const { getSql } = await import("@/lib/db.server");
        const staff = await getStaffFromRequest(request);
        if (!staff) return json({ error: "Unauthorized" }, 401);
        if (staff.role !== "admin")
          return json({ error: "Only administrators can manage staff." }, 403);
        const rows = await getSql()`
          select email, role, created_at::text as created_at
          from staff_users
          order by email asc
        `;
        return json({ staff: rows });
      },
      POST: async ({ request }) => {
        const { getStaffFromRequest, hashPassword } = await import("@/lib/session.server");
        const { getSql } = await import("@/lib/db.server");
        const staff = await getStaffFromRequest(request);
        if (!staff) return json({ error: "Unauthorized" }, 401);
        if (staff.role !== "admin")
          return json({ error: "Only administrators can manage staff." }, 403);
        let body: { email?: unknown; role?: unknown; password?: unknown };
        try {
          body = (await request.json()) as { email?: unknown; role?: unknown; password?: unknown };
        } catch {
          return json({ error: "Invalid request." }, 400);
        }
        const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
        const role = typeof body.role === "string" ? body.role : "";
        const password = typeof body.password === "string" ? body.password : "";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
          return json({ error: "Enter a valid email address." }, 400);
        if (!ROLES.includes(role as (typeof ROLES)[number]))
          return json({ error: "Unknown role." }, 400);
        if (password.length < 8)
          return json({ error: "Use a password of at least 8 characters." }, 400);
        await getSql()`
          insert into staff_users (email, password_hash, role)
          values (${email}, ${hashPassword(password)}, ${role})
          on conflict (email) do update set password_hash = excluded.password_hash, role = excluded.role
        `;
        return json({ ok: true });
      },
      DELETE: async ({ request }) => {
        const { getStaffFromRequest } = await import("@/lib/session.server");
        const { getSql } = await import("@/lib/db.server");
        const staff = await getStaffFromRequest(request);
        if (!staff) return json({ error: "Unauthorized" }, 401);
        if (staff.role !== "admin")
          return json({ error: "Only administrators can manage staff." }, 403);
        const email = (new URL(request.url).searchParams.get("email") ?? "").trim().toLowerCase();
        if (email === "") return json({ error: "An email address is required." }, 400);
        if (email === staff.email)
          return json({ error: "You cannot remove your own access." }, 400);
        await getSql()`delete from staff_users where email = ${email}`;
        return json({ ok: true });
      },
    },
  },
});
