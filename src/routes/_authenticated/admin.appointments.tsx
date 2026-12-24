import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  AdminPageTitle,
  canSeeRequests,
  RequireAccess,
  useStaff,
} from "@/components/admin/staff-context";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { formatDate, telHref } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/appointments")({
  component: AppointmentsAdmin,
});

type Request = Tables<"appointment_requests">;
const PAGE_SIZE = 20;
const STATUSES = [
  ["new", "New"],
  ["contacted", "Contacted"],
  ["confirmed", "Confirmed"],
  ["closed", "Closed"],
] as const;
const statusLabel = (value: string) => STATUSES.find(([v]) => v === value)?.[1] ?? value;

const receivedFormat = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

function AppointmentsAdmin() {
  const { roles } = useStaff();
  return (
    <RequireAccess allowed={canSeeRequests(roles)}>
      <RequestList isAdmin={roles.includes("admin")} />
    </RequireAccess>
  );
}

function RequestList({ isAdmin }: { isAdmin: boolean }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(0);
  const [deleting, setDeleting] = useState<Request | null>(null);

  const list = useQuery({
    queryKey: ["admin", "appointments", status, page],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      let query = supabase
        .from("appointment_requests")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .order("id")
        .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);
      if (status !== "all") query = query.eq("status", status);
      const { data, error, count } = await query;
      if (error) throw error;
      return { rows: data, total: count ?? 0 };
    },
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin"] });

  const update = useMutation({
    mutationFn: async (input: { id: string; status?: string; staff_notes?: string }) => {
      const { id, ...changes } = input;
      const { error } = await supabase.from("appointment_requests").update(changes).eq("id", id);
      if (error) throw error;
    },
    onSuccess: async () => {
      toast.success("Updated.");
      await refresh();
    },
    onError: () => toast.error("The request could not be updated."),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("appointment_requests").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: async () => {
      toast.success("Request deleted.");
      setDeleting(null);
      await refresh();
    },
    onError: () => toast.error("The request could not be deleted."),
  });

  const total = list.data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <AdminPageTitle
        title="Appointment requests"
        description="Requests sent from the website, newest first. A request is not a booking until you have contacted the patient and agreed a time."
        action={
          <div className="w-44">
            <label htmlFor="status-filter" className="sr-only">
              Filter by status
            </label>
            <Select
              value={status}
              onValueChange={(v) => {
                setStatus(v);
                setPage(0);
              }}
            >
              <SelectTrigger id="status-filter">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All requests</SelectItem>
                {STATUSES.map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />

      {list.isPending ? (
        <p className="flex items-center gap-2 py-12 text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> Loading…
        </p>
      ) : list.isError ? (
        <p role="alert" className="py-12 text-destructive">
          Requests could not be loaded. Please refresh the page.
        </p>
      ) : list.data.rows.length === 0 ? (
        <p className="border border-dashed border-border py-16 text-center text-muted-foreground">
          {status === "all"
            ? "No appointment requests yet."
            : `No requests marked "${statusLabel(status)}".`}
        </p>
      ) : (
        <ul className="grid gap-4">
          {list.data.rows.map((r: Request) => (
            <RequestCard
              key={r.id}
              request={r}
              saving={update.isPending}
              onUpdate={(changes) => update.mutate({ id: r.id, ...changes })}
              {...(isAdmin ? { onDelete: () => setDeleting(r) } : {})}
            />
          ))}
        </ul>
      )}

      {total > PAGE_SIZE ? (
        <div className="mt-8 flex items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            Page {page + 1} of {pages} · {total} requests
          </p>
          <div className="flex gap-2">
            <Button variant="outline" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <Button
              variant="outline"
              disabled={page + 1 >= pages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      ) : null}

      <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this request?</AlertDialogTitle>
            <AlertDialogDescription>
              The patient's details will be permanently removed. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                if (deleting) remove.mutate(deleting.id);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function RequestCard({
  request: r,
  saving,
  onUpdate,
  onDelete,
}: {
  request: Request;
  saving: boolean;
  onUpdate: (changes: { status?: string; staff_notes?: string }) => void;
  onDelete?: () => void;
}) {
  const [notes, setNotes] = useState(r.staff_notes);
  const label = "text-xs text-muted-foreground";
  return (
    <li className="border border-border bg-surface p-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_14rem]">
        <div className="min-w-0">
          <p className="font-display text-xl tracking-[-0.02em] text-navy">{r.patient_name}</p>
          <p className="mt-2">
            <a href={telHref(r.phone)} className="font-medium text-teal-deep underline">
              {r.phone}
            </a>
          </p>
          {r.email ? (
            <p className="mt-1 truncate text-sm">
              <a href={`mailto:${r.email}`} className="underline">
                {r.email}
              </a>
            </p>
          ) : null}
          <p className={`${label} mt-3`}>
            Received {receivedFormat.format(new Date(r.created_at))}
          </p>
        </div>
        <dl className="grid content-start gap-2 text-sm">
          <div>
            <dt className={label}>Speciality</dt>
            <dd>{r.department_name || "Not given"}</dd>
          </div>
          <div>
            <dt className={label}>Doctor</dt>
            <dd>{r.doctor_name || "No preference"}</dd>
          </div>
          <div>
            <dt className={label}>Preferred</dt>
            <dd>
              {r.preferred_date ? formatDate(r.preferred_date) : "No date"}
              {r.preferred_time ? ` · ${r.preferred_time}` : ""}
            </dd>
          </div>
        </dl>
        <div>
          <label htmlFor={`status-${r.id}`} className={label}>
            Status
          </label>
          <Select
            value={r.status}
            onValueChange={(status) => onUpdate({ status })}
            disabled={saving}
          >
            <SelectTrigger id={`status-${r.id}`} className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map(([value, text]) => (
                <SelectItem key={value} value={value}>
                  {text}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="mt-5 border-t border-border pt-4">
        <label htmlFor={`notes-${r.id}`} className={label}>
          Staff notes (administrative only; do not record medical details)
        </label>
        <Textarea
          id={`notes-${r.id}`}
          rows={2}
          className="mt-1"
          value={notes}
          maxLength={1000}
          onChange={(e) => setNotes(e.target.value)}
        />
        <div className="mt-3 flex justify-between gap-2">
          {onDelete ? (
            <Button variant="ghost" size="sm" onClick={onDelete}>
              Delete request
            </Button>
          ) : (
            <span />
          )}
          <Button
            variant="outline"
            size="sm"
            disabled={saving || notes === r.staff_notes}
            onClick={() => onUpdate({ staff_notes: notes })}
          >
            Save notes
          </Button>
        </div>
      </div>
    </li>
  );
}
