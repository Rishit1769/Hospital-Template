import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { FieldInput, toPayload } from "@/components/admin/field-input";
import {
  adminDb,
  AdminPageTitle,
  canEditContent,
  RequireAccess,
  useStaff,
} from "@/components/admin/staff-context";
import { Button } from "@/components/ui/button";
import { SETTINGS_GROUPS } from "@/lib/admin-resources";

export const Route = createFileRoute("/_authenticated/admin/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const { roles } = useStaff();
  return (
    <RequireAccess allowed={canEditContent(roles)}>
      <SettingsForm />
    </RequireAccess>
  );
}

function SettingsForm() {
  const queryClient = useQueryClient();
  const [values, setValues] = useState<Record<string, unknown> | null>(null);

  const settings = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: async () => {
      const { data, error } = await adminDb.from("site_settings").select("*").eq("id", 1).single();
      if (error) throw error;
      return data as Record<string, unknown>;
    },
  });

  useEffect(() => {
    if (settings.data && values === null) setValues({ ...settings.data });
  }, [settings.data, values]);

  const save = useMutation({
    mutationFn: async (next: Record<string, unknown>) => {
      const fields = SETTINGS_GROUPS.flatMap((g) => g.fields);
      const missing = fields.find((f) => f.required && String(next[f.name] ?? "").trim() === "");
      if (missing) throw new Error(`Please fill in "${missing.label}".`);
      const payload = { ...toPayload(fields, next), updated_at: new Date().toISOString() };
      const { error } = await adminDb.from("site_settings").update(payload).eq("id", 1);
      if (error) throw new Error("The changes could not be saved. Please try again.");
    },
    onSuccess: async () => {
      toast.success("Saved. The website will update within about a minute.");
      await queryClient.invalidateQueries();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "The changes could not be saved."),
  });

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (values) save.mutate(values);
  }

  return (
    <>
      <AdminPageTitle
        title="Hospital details and hero"
        description="Hospital information, contact and emergency numbers, the homepage video and search settings."
      />
      {settings.isError ? (
        <p role="alert" className="text-destructive">
          These details could not be loaded. Please refresh the page.
        </p>
      ) : values === null ? (
        <p className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> Loading…
        </p>
      ) : (
        <form onSubmit={onSubmit} className="grid max-w-3xl gap-12">
          {SETTINGS_GROUPS.map((group) => (
            <fieldset key={group.title} className="grid gap-6">
              <legend className="mb-1 font-display text-xl tracking-[-0.02em] text-navy">{group.title}</legend>
              <p className="-mt-4 text-sm text-muted-foreground">{group.description}</p>
              {group.fields.map((field) => (
                <FieldInput
                  key={field.name}
                  field={field}
                  value={values[field.name]}
                  onChange={(value) => setValues((prev) => ({ ...prev, [field.name]: value }))}
                />
              ))}
            </fieldset>
          ))}
          <div className="sticky bottom-0 -mx-1 flex justify-end border-t border-border bg-background px-1 py-4">
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? <Loader2 className="animate-spin" /> : null}
              Save changes
            </Button>
          </div>
        </form>
      )}
    </>
  );
}
