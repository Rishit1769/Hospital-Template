import { createContext, useContext, type ReactNode } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { StaffRole } from "@/lib/staff.functions";

export type StaffAccess = { email: string; roles: StaffRole[] };

const StaffContext = createContext<StaffAccess>({ email: "", roles: [] });
export const StaffProvider = StaffContext.Provider;
export const useStaff = () => useContext(StaffContext);

export const ROLE_LABELS: Record<StaffRole, string> = {
  admin: "Administrator",
  editor: "Content editor",
  front_desk: "Front desk",
};

export const canEditContent = (roles: StaffRole[]) =>
  roles.includes("admin") || roles.includes("editor");
export const canSeeRequests = (roles: StaffRole[]) =>
  roles.includes("admin") || roles.includes("front_desk");

/** The signed-in staff member's client, for tables configured at runtime. Access rules still apply. */
export const adminDb = supabase as unknown as SupabaseClient;

export function RequireAccess({ allowed, children }: { allowed: boolean; children: ReactNode }) {
  if (allowed) return <>{children}</>;
  return (
    <div className="py-20 text-center">
      <h1 className="font-display text-2xl text-navy">You don't have access to this area.</h1>
      <p className="mt-3 text-muted-foreground">
        Ask an administrator if you need it for your role.
      </p>
    </div>
  );
}

export function AdminPageTitle({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
      <div>
        <h1 className="font-display text-3xl tracking-[-0.02em] text-navy">{title}</h1>
        {description ? <p className="mt-2 max-w-2xl text-muted-foreground">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}
