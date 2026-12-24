import { createFileRoute } from "@tanstack/react-router";

function json(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...headers,
    },
  });
}

export const Route = createFileRoute("/api/staff/login")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { verifyCredentials, sessionCookieHeader } = await import("@/lib/session.server");
        let body: { email?: unknown; password?: unknown };
        try {
          body = (await request.json()) as { email?: unknown; password?: unknown };
        } catch {
          return json({ error: "Invalid request." }, 400);
        }
        const email = typeof body.email === "string" ? body.email : "";
        const password = typeof body.password === "string" ? body.password : "";
        if (email.trim() === "" || password === "") {
          return json({ error: "Enter your email address and password." }, 400);
        }
        const staff = await verifyCredentials(email, password);
        if (!staff) return json({ error: "Incorrect email address or password." }, 401);
        return json({ ok: true, email: staff.email, role: staff.role }, 200, {
          "set-cookie": sessionCookieHeader(staff.email),
        });
      },
    },
  },
});
