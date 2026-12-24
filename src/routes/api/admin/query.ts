import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/admin/query")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { runAdminQuery } = await import("@/lib/admin-api.server");
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return new Response(
            JSON.stringify({ data: null, error: { message: "Invalid JSON body." } }),
            {
              status: 400,
              headers: {
                "content-type": "application/json; charset=utf-8",
                "cache-control": "no-store",
              },
            },
          );
        }
        const result = await runAdminQuery(request, (body ?? {}) as Record<string, unknown>);
        return new Response(JSON.stringify(result.body), {
          status: result.status,
          headers: {
            "content-type": "application/json; charset=utf-8",
            "cache-control": "no-store",
          },
        });
      },
    },
  },
});
