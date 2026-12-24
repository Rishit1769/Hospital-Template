import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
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
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { Resource } from "@/lib/admin-resources";
import { slugify } from "@/lib/format";
import { FieldInput, toPayload } from "./field-input";
import { adminDb, AdminPageTitle } from "./staff-context";

type Row = Record<string, unknown> & { id: string };

export function ResourceManager({ resource }: { resource: Resource }) {
  const queryClient = useQueryClient();
  const key = ["admin", "resource", resource.table];
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [deleting, setDeleting] = useState<Row | null>(null);

  const list = useQuery({
    queryKey: key,
    queryFn: async () => {
      const { data, error } = await adminDb
        .from(resource.table)
        .select("*")
        .order(resource.orderBy.column, { ascending: resource.orderBy.ascending })
        .order("id")
        .limit(500);
      if (error) throw error;
      return data as Row[];
    },
  });

  // Public pages cache content for a minute; refresh it after every change.
  const refresh = () => queryClient.invalidateQueries();

  const save = useMutation({
    mutationFn: async (values: Record<string, unknown>) => {
      const payload = toPayload(resource.fields, values);
      if (resource.slugFrom) {
        const slug = slugify(String(payload["slug"] || payload[resource.slugFrom] || ""));
        if (slug === "") throw new Error("Please enter a name.");
        payload["slug"] = slug;
      }
      const id = values["id"];
      const result =
        typeof id === "string"
          ? await adminDb.from(resource.table).update(payload).eq("id", id)
          : await adminDb.from(resource.table).insert(payload);
      if (result.error) {
        throw new Error(
          result.error.code === "23505"
            ? "Another entry already uses that web address name. Please choose a different one."
            : "The change could not be saved. Check that you have access and try again.",
        );
      }
    },
    onSuccess: async () => {
      toast.success("Saved.");
      setEditing(null);
      await refresh();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "The change could not be saved."),
  });

  const remove = useMutation({
    mutationFn: async (row: Row) => {
      const { error } = await adminDb.from(resource.table).delete().eq("id", row.id);
      if (error) throw error;
    },
    onSuccess: async () => {
      toast.success("Deleted.");
      setDeleting(null);
      await refresh();
    },
    onError: () => toast.error("This could not be deleted."),
  });

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (editing) save.mutate(editing);
  }

  return (
    <>
      <AdminPageTitle
        title={resource.title}
        description={resource.description}
        action={
          <Button onClick={() => setEditing({ ...resource.defaults })}>
            <Plus />
            Add {resource.singular}
          </Button>
        }
      />

      {list.isPending ? (
        <p className="flex items-center gap-2 py-12 text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> Loading…
        </p>
      ) : list.isError ? (
        <p role="alert" className="py-12 text-destructive">
          This list could not be loaded. Please refresh the page.
        </p>
      ) : list.data.length === 0 ? (
        <p className="border border-dashed border-border py-16 text-center text-muted-foreground">
          Nothing here yet. Add the first {resource.singular}.
        </p>
      ) : (
        <ul className="divide-y divide-border border-y border-border bg-surface">
          {list.data.map((row) => {
            const visible = resource.visibleField ? row[resource.visibleField] === true : true;
            return (
              <li key={row.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-4">
                <div className="min-w-0">
                  <p className="truncate font-medium text-navy">
                    {String(row[resource.titleField] ?? "") || "Untitled"}
                  </p>
                  {resource.subtitleField ? (
                    <p className="truncate text-sm text-muted-foreground">
                      {String(row[resource.subtitleField] ?? "")}
                    </p>
                  ) : null}
                  {resource.visibleField ? (
                    <p className={`mt-1 text-xs ${visible ? "text-teal-deep" : "text-muted-foreground"}`}>
                      {visible ? "Shown on the website" : "Not shown on the website"}
                    </p>
                  ) : null}
                </div>
                <div className="flex shrink-0 gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Edit ${String(row[resource.titleField] ?? resource.singular)}`}
                    onClick={() => setEditing({ ...row })}
                  >
                    <Pencil />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${String(row[resource.titleField] ?? resource.singular)}`}
                    onClick={() => setDeleting(row)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Sheet open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-2xl">
          <SheetHeader>
            <SheetTitle>
              {editing && typeof editing["id"] === "string" ? "Edit" : "Add"} {resource.singular}
            </SheetTitle>
            <SheetDescription>Changes appear on the website within about a minute.</SheetDescription>
          </SheetHeader>
          {editing ? (
            <form onSubmit={onSubmit} className="grid gap-6 px-4 pb-8">
              {resource.fields.map((field) => (
                <FieldInput
                  key={field.name}
                  field={field}
                  value={editing[field.name]}
                  onChange={(value) => setEditing((prev) => ({ ...prev, [field.name]: value }))}
                />
              ))}
              <div className="flex justify-end gap-2 border-t border-border pt-6">
                <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={save.isPending}>
                  {save.isPending ? <Loader2 className="animate-spin" /> : null}
                  Save
                </Button>
              </div>
            </form>
          ) : null}
        </SheetContent>
      </Sheet>

      <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this {resource.singular}?</AlertDialogTitle>
            <AlertDialogDescription>
              It will be removed from the website. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                if (deleting) remove.mutate(deleting);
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
