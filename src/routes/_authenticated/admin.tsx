import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import {
  canEditContent,
  canSeeRequests,
  ROLE_LABELS,
  StaffProvider,
} from "@/components/admin/staff-context";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { RESOURCES } from "@/lib/admin-resources";
import { SITE_NAME } from "@/lib/seo";
import { claimStaffAccess } from "@/lib/staff.functions";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [{ title: `Staff dashboard | ${SITE_NAME}` }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: AdminLayout,
});

const navItem =
  "block rounded-sm px-3 py-2 text-sm text-foreground/80 transition-colors hover:bg-secondary data-[status=active]:bg-navy data-[status=active]:text-navy-foreground whitespace-nowrap";

function AdminLayout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const claim = useServerFn(claimStaffAccess);
  const access = useQuery({
    queryKey: ["staff-access"],
    queryFn: () => claim(),
    staleTime: 5 * 60_000,
    retry: 1,
  });

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }

  if (access.isPending) {
    return (
      <div className="flex min-h-svh items-center justify-center text-muted-foreground">
        <Loader2 className="mr-2 size-4 animate-spin" /> Checking your access…
      </div>
    );
  }

  if (access.isError || access.data.roles.length === 0) {
    return (
      <div className="flex min-h-svh items-center justify-center px-6">
        <div className="max-w-md text-center">
          <h1 className="font-display text-3xl tracking-[-0.02em] text-navy">
            {access.isError ? "We couldn't check your access." : "You don't have staff access yet."}
          </h1>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            {access.isError
              ? "Please try again in a moment."
              : `You are signed in as ${access.data.email}. Ask a hospital administrator to invite this email address, then sign in again.`}
          </p>
          <div className="mt-8 flex justify-center gap-3">
            {access.isError ? <Button onClick={() => void access.refetch()}>Try again</Button> : null}
            <Button variant="outline" onClick={() => void signOut()}>
              Sign out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const { roles, email } = access.data;
  return (
    <StaffProvider value={access.data}>
      <div className="min-h-svh bg-background lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="border-b border-border bg-surface lg:sticky lg:top-0 lg:h-svh lg:overflow-y-auto lg:border-r lg:border-b-0">
          <div className="flex items-center justify-between gap-4 px-5 py-5">
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-semibold tracking-[-0.02em] text-navy">
                Staff dashboard
              </p>
              <p className="truncate text-xs text-muted-foreground">{SITE_NAME}</p>
            </div>
          </div>
          <nav aria-label="Dashboard" className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible">
            <Link to="/admin" activeOptions={{ exact: true }} className={navItem}>
              Overview
            </Link>
            {canSeeRequests(roles) ? (
              <Link to="/admin/appointments" className={navItem}>
                Appointment requests
              </Link>
            ) : null}
            {canEditContent(roles) ? (
              <>
                <p className="eyebrow hidden px-3 pt-5 pb-2 text-muted-foreground lg:block">Content</p>
                {RESOURCES.map((r) => (
                  <Link key={r.key} to="/admin/content/$resource" params={{ resource: r.key }} className={navItem}>
                    {r.title}
                  </Link>
                ))}
                <p className="eyebrow hidden px-3 pt-5 pb-2 text-muted-foreground lg:block">Website</p>
                <Link to="/admin/settings" className={navItem}>
                  Hospital details and hero
                </Link>
              </>
            ) : null}
            {roles.includes("admin") ? (
              <Link to="/admin/staff" className={navItem}>
                Staff access
              </Link>
            ) : null}
          </nav>
          <div className="hidden border-t border-border px-5 py-5 lg:block">
            <p className="truncate text-sm text-navy">{email}</p>
            <p className="text-xs text-muted-foreground">{roles.map((r) => ROLE_LABELS[r]).join(", ")}</p>
            <div className="mt-4 flex gap-2">
              <Button variant="outline" size="sm" onClick={() => void signOut()}>
                Sign out
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/">View website</Link>
              </Button>
            </div>
          </div>
        </aside>
        <main className="min-w-0 px-5 py-8 lg:px-12 lg:py-12">
          <div className="mb-6 flex items-center justify-between gap-3 lg:hidden">
            <p className="min-w-0 truncate text-sm text-muted-foreground">{email}</p>
            <Button variant="outline" size="sm" onClick={() => void signOut()}>
              Sign out
            </Button>
          </div>
          <Outlet />
        </main>
      </div>
    </StaffProvider>
  );
}
