import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  AdminPageTitle,
  canEditContent,
  canSeeRequests,
  useStaff,
} from "@/components/admin/staff-context";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Overview,
});

function Overview() {
  const { roles } = useStaff();
  const requests = canSeeRequests(roles);
  const content = canEditContent(roles);

  const counts = useQuery({
    queryKey: ["admin", "overview", requests, content],
    queryFn: async () => {
      const count = async (table: "doctors" | "articles" | "departments") => {
        const { count: total, error } = await supabase
          .from(table)
          .select("id", { count: "exact", head: true });
        if (error) throw error;
        return total ?? 0;
      };
      const countNew = async () => {
        const { count: total, error } = await supabase
          .from("appointment_requests")
          .select("id", { count: "exact", head: true })
          .eq("status", "new");
        if (error) throw error;
        return total ?? 0;
      };
      const [newRequests, doctors, articles, departments] = await Promise.all([
        requests ? countNew() : Promise.resolve(null),
        content ? count("doctors") : Promise.resolve(null),
        content ? count("articles") : Promise.resolve(null),
        content ? count("departments") : Promise.resolve(null),
      ]);
      return { newRequests, doctors, articles, departments };
    },
  });

  const tile = "block border border-border bg-surface p-6 transition-colors hover:border-navy";
  const figure = "font-display text-5xl font-medium tracking-[-0.03em] text-navy tabular-nums";
  const show = (n: number | null | undefined) => (counts.isPending ? "…" : (n ?? "–"));

  return (
    <>
      <AdminPageTitle
        title="Overview"
        description="Manage what appears on the hospital website. Changes go live within about a minute."
      />
      {counts.isError ? (
        <p role="alert" className="mb-6 text-destructive">
          The summary could not be loaded. Please refresh the page.
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {requests ? (
          <Link to="/admin/appointments" className={tile}>
            <p className={figure}>{show(counts.data?.newRequests)}</p>
            <p className="mt-3 text-sm text-muted-foreground">New appointment requests</p>
          </Link>
        ) : null}
        {content ? (
          <>
            <Link to="/admin/content/$resource" params={{ resource: "doctors" }} className={tile}>
              <p className={figure}>{show(counts.data?.doctors)}</p>
              <p className="mt-3 text-sm text-muted-foreground">Doctor profiles</p>
            </Link>
            <Link to="/admin/content/$resource" params={{ resource: "departments" }} className={tile}>
              <p className={figure}>{show(counts.data?.departments)}</p>
              <p className="mt-3 text-sm text-muted-foreground">Medical departments</p>
            </Link>
            <Link to="/admin/content/$resource" params={{ resource: "articles" }} className={tile}>
              <p className={figure}>{show(counts.data?.articles)}</p>
              <p className="mt-3 text-sm text-muted-foreground">Health articles</p>
            </Link>
          </>
        ) : null}
      </div>
      <p className="mt-10 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Patient details in this dashboard are confidential. Do not copy them outside the hospital's
        own systems, and sign out when you finish on a shared computer.
      </p>
    </>
  );
}
