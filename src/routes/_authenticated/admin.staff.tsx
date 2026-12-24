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

type StaffRow = { email: string; role: StaffRole; created_at: string };

function StaffManager() {
  const queryClient = useQueryClient();
  const { email: myEmail } = useStaff();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<StaffRole>("editor");
  const [password, setPassword] = useState("");

  const staff = useQuery({
    queryKey: ["admin", "staff"],
    queryFn: async () => {
      const response = await fetch("/api/admin/staff", { credentials: "same-origin" });
      if (!response.ok) throw new Error("Could not load staff access.");
      const result = (await response.json()) as { staff: StaffRow[] };
      return result.staff;
    },
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin", "staff"] });

  const add = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/admin/staff", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), role, password }),
      });
      const result = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) throw new Error(result?.error ?? "The staff member could not be saved.");
    },
    onSuccess: async () => {
      toast.success("Saved. Share the email address and password with them privately.");
      setEmail("");
      setPassword("");
      await refresh();
    },
    onError: (e) =>
      toast.error(e instanceof Error ? e.message : "The staff member could not be saved."),
  });

  const remove = useMutation({
    mutationFn: async (address: string) => {
      const response = await fetch(`/api/admin/staff?email=${encodeURIComponent(address)}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      const result = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) throw new Error(result?.error ?? "Access could not be removed.");
    },
    onSuccess: async () => {
      toast.success("Access removed.");
      await refresh();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Access could not be removed."),
  });

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    add.mutate();
  }

  return (
    <>
      <AdminPageTitle
        title="Staff access"
        description="Add colleagues with their email address and a password, and choose what they can do. Adding an existing email address updates their role and password."
      />

      <form
        onSubmit={onSubmit}
        className="grid max-w-4xl gap-4 border border-border bg-surface p-5 sm:grid-cols-[minmax(0,1fr)_11rem_minmax(0,1fr)_auto] sm:items-end"
      >
        <div className="grid gap-2">
          <Label htmlFor="staff-new-email">Email address</Label>
          <Input
            id="staff-new-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="staff-new-role">Role</Label>
          <Select value={role} onValueChange={(v) => setRole(v as StaffRole)}>
            <SelectTrigger id="staff-new-role">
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
        <div className="grid gap-2">
          <Label htmlFor="staff-new-password">Password (8+ characters)</Label>
          <Input
            id="staff-new-password"
            type="text"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <Button type="submit" disabled={add.isPending}>
          {add.isPending ? <Loader2 className="animate-spin" /> : null}
          Add
        </Button>
        <p className="text-xs text-muted-foreground sm:col-span-4">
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
        <div className="mt-12 grid max-w-4xl gap-12">
          <section>
            <h2 className="font-display text-xl tracking-[-0.02em] text-navy">
              People with access
            </h2>
            {staff.data.length === 0 ? (
              <p className="mt-4 text-muted-foreground">No staff accounts yet.</p>
            ) : (
              <ul className="mt-4 divide-y divide-border border-y border-border bg-surface">
                {staff.data.map((row) => (
                  <li
                    key={row.email}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-navy">{row.email}</p>
                      <p className="text-sm text-muted-foreground">{ROLE_LABELS[row.role]}</p>
                    </div>
                    {row.email === myEmail ? (
                      <span className="text-xs text-muted-foreground">You</span>
                    ) : (
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove access for ${row.email}`}
                        disabled={remove.isPending}
                        onClick={() => remove.mutate(row.email)}
                      >
                        <Trash2 />
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 text-sm text-muted-foreground">
              Staff sign in at the staff sign-in page with their email address and password.
            </p>
          </section>
        </div>
      )}
    </>
  );
}
