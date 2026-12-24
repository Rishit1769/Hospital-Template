import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/staff/session")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { getStaffFromRequest } = await import("@/lib/session.server");
        const staff = await getStaffFromRequest(request);
        return new Response(
          JSON.stringify({
            user: staff ? { id: staff.email, email: staff.email, role: staff.role } : null,
          }),
          {
            status: 200,
            headers: {
              "content-type": "application/json; charset=utf-8",
              "cache-control": "no-store",
            },
          },
        );
      },
    },
  },
});
