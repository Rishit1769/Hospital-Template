import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AdminPageTitle,
  RequireAccess,
  ROLE_LABELS,
  useStaff,
} from "@/components/admin/staff-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import type { StaffRole } from "@/lib/staff.functions";

export const Route = createFileRoute("/_authenticated/admin/staff")({
  component: StaffPage,
});

function StaffPage() {
  const { roles } = useStaff();
  return (
    <RequireAccess allowed={roles.includes("admin")}>
      <StaffManager />
    </RequireAccess>
  );
}

const ROLE_HELP: Record<StaffRole, string> = {
  admin: "Everything, including staff access and appointment requests",
  editor: "Website content only; cannot see appointment requests",
  front_desk: "Appointment requests only",
};

function StaffManager() {
  const queryClient = useQueryClient();
  const { email: myEmail } = useStaff();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<StaffRole>("editor");

  const staff = useQuery({
    queryKey: ["admin", "staff"],
    queryFn: async () => {
      const [invites, active] = await Promise.all([
        supabase.from("staff_invites").select("*").order("email"),
        supabase.from("user_roles").select("id, email, role, user_id").order("email").order("id"),
      ]);
      if (invites.error) throw invites.error;
      if (active.error) throw active.error;
      return { invites: invites.data, active: active.data };
    },
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin", "staff"] });

  const invite = useMutation({
    mutationFn: async () => {
      const address = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) throw new Error("Enter a valid email address.");
      const { error } = await supabase.from("staff_invites").upsert({ email: address, role });
      if (error) throw new Error("The invitation could not be saved.");
    },
    onSuccess: async () => {
      toast.success("Invitation saved. They get access the next time they sign in.");
      setEmail("");
      await refresh();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "The invitation could not be saved."),
  });

  const removeInvite = useMutation({
    mutationFn: async (address: string) => {
      const { error } = await supabase.from("staff_invites").delete().eq("email", address);
      if (error) throw error;
    },
    onSuccess: refresh,
    onError: () => toast.error("The invitation could not be removed."),
  });

  const removeRole = useMutation({
    mutationFn: async (input: { id: string; email: string | null }) => {
      // Remove the invitation too, or the role would be granted again at next sign-in.
      if (input.email) {
        const invites = await supabase.from("staff_invites").delete().eq("email", input.email);
        if (invites.error) throw invites.error;
      }
      const { error } = await supabase.from("user_roles").delete().eq("id", input.id);
      if (error) throw error;
    },
    onSuccess: async () => {
      toast.success("Access removed.");
      await refresh();
    },
    onError: () => toast.error("Access could not be removed."),
  });

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    invite.mutate();
  }

  return (
    <>
      <AdminPageTitle
        title="Staff access"
        description="Invite colleagues by their Google email address and choose what they can do."
      />

      <form onSubmit={onSubmit} className="grid max-w-3xl gap-4 border border-border bg-surface p-5 sm:grid-cols-[minmax(0,1fr)_14rem_auto] sm:items-end">
        <div className="grid gap-2">
          <Label htmlFor="invite-email">Email address</Label>
          <Input id="invite-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="invite-role">Role</Label>
          <Select value={role} onValueChange={(v) => setRole(v as StaffRole)}>
            <SelectTrigger id="invite-role">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(ROLE_LABELS) as StaffRole[]).map((r) => (
                <SelectItem key={r} value={r}>
                  {ROLE_LABELS[r]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button type="submit" disabled={invite.isPending}>
          {invite.isPending ? <Loader2 className="animate-spin" /> : null}
          Invite
        </Button>
        <p className="text-xs text-muted-foreground sm:col-span-3">
          {ROLE_LABELS[role]}: {ROLE_HELP[role]}.
        </p>
      </form>

      {staff.isPending ? (
        <p className="mt-10 flex items-center gap-2 text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> Loading…
        </p>
      ) : staff.isError ? (
        <p role="alert" className="mt-10 text-destructive">
          Staff access could not be loaded. Please refresh the page.
        </p>
      ) : (
        <div className="mt-12 grid max-w-3xl gap-12">
          <section>
            <h2 className="font-display text-xl tracking-[-0.02em] text-navy">People with access</h2>
            {staff.data.active.length === 0 ? (
              <p className="mt-4 text-muted-foreground">Nobody has signed in yet.</p>
            ) : (
              <ul className="mt-4 divide-y divide-border border-y border-border bg-surface">
                {staff.data.active.map((row) => (
                  <li key={row.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-navy">{row.email ?? "Unknown email"}</p>
                      <p className="text-sm text-muted-foreground">{ROLE_LABELS[row.role]}</p>
                    </div>
                    {row.email === myEmail ? (
                      <span className="text-xs text-muted-foreground">You</span>
                    ) : (
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove access for ${row.email ?? "this person"}`}
                        disabled={removeRole.isPending}
                        onClick={() => removeRole.mutate({ id: row.id, email: row.email })}
                      >
                        <Trash2 />
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section>
            <h2 className="font-display text-xl tracking-[-0.02em] text-navy">Invitations</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              An invited person receives their role the first time they sign in with that Google account.
            </p>
            {staff.data.invites.length === 0 ? (
              <p className="mt-4 text-muted-foreground">No invitations.</p>
            ) : (
              <ul className="mt-4 divide-y divide-border border-y border-border bg-surface">
                {staff.data.invites.map((row) => (
                  <li key={row.email} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-navy">{row.email}</p>
                      <p className="text-sm text-muted-foreground">{ROLE_LABELS[row.role]}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove invitation for ${row.email}`}
                      disabled={removeInvite.isPending || row.email === myEmail}
                      onClick={() => removeInvite.mutate(row.email)}
                    >
                      <Trash2 />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </>
  );
}
