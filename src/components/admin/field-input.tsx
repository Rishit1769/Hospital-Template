import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Field } from "@/lib/admin-resources";
import { createMediaUpload } from "@/lib/staff.functions";

const NONE = "none";

function MediaField({
  id,
  kind,
  value,
  onChange,
}: {
  id: string;
  kind: "image" | "video";
  value: string;
  onChange: (value: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const prepare = useServerFn(createMediaUpload);

  async function upload(file: File) {
    const limit = kind === "video" ? 50 : 8;
    if (file.size > limit * 1024 * 1024) {
      toast.error(`That file is too large. The limit is ${limit} MB.`);
      return;
    }
    setBusy(true);
    try {
      const slot = await prepare({ data: { filename: file.name, contentType: file.type } });
      const form = new FormData();
      form.append("path", slot.path);
      form.append("file", file);
      const response = await fetch("/api/admin/upload", {
        method: "POST",
        credentials: "same-origin",
        body: form,
      });
      if (!response.ok) {
        const failure = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(failure?.error ?? "Upload failed");
      }
      onChange(`/api/public/media/${slot.path}`);
      toast.success("File uploaded. Save to apply it.");
    } catch {
      toast.error("The upload did not complete. Please try again.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="grid gap-3">
      {value ? (
        kind === "image" ? (
          <img src={value} alt="" className="h-32 w-48 bg-secondary object-cover" />
        ) : (
          <video
            src={value}
            controls
            muted
            preload="none"
            className="h-32 w-56 bg-secondary object-cover"
          />
        )
      ) : null}
      <div className="flex gap-2">
        <Input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Upload a file, or paste a link"
        />
        <input
          ref={input}
          type="file"
          className="hidden"
          accept={kind === "image" ? "image/*" : "video/mp4,video/webm"}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void upload(file);
          }}
        />
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => input.current?.click()}
        >
          {busy ? <Loader2 className="animate-spin" /> : <Upload />}
          Upload
        </Button>
      </div>
    </div>
  );
}

export function FieldInput({
  field,
  value,
  onChange,
}: {
  field: Field;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const id = `field-${field.name}`;
  const text = typeof value === "string" ? value : value == null ? "" : String(value);

  const departments = useQuery({
    queryKey: ["admin", "department-options"],
    enabled: field.type === "department",
    queryFn: async () => {
      const { data, error } = await supabase.from("departments").select("id, name").order("name");
      if (error) throw error;
      return data;
    },
  });

  if (field.type === "boolean") {
    return (
      <div className="flex items-center justify-between gap-6 border border-border px-4 py-3">
        <div>
          <Label htmlFor={id}>{field.label}</Label>
          {field.help ? <p className="mt-1 text-xs text-muted-foreground">{field.help}</p> : null}
        </div>
        <Switch id={id} checked={value === true} onCheckedChange={(v) => onChange(v)} />
      </div>
    );
  }

  let control;
  switch (field.type) {
    case "textarea":
      control = (
        <Textarea
          id={id}
          rows={3}
          value={text}
          required={field.required}
          onChange={(e) => onChange(e.target.value)}
        />
      );
      break;
    case "longtext":
      control = (
        <Textarea
          id={id}
          rows={12}
          value={text}
          required={field.required}
          onChange={(e) => onChange(e.target.value)}
        />
      );
      break;
    case "lines":
      control = (
        <Textarea
          id={id}
          rows={6}
          value={Array.isArray(value) ? value.join("\n") : text}
          onChange={(e) => onChange(e.target.value.split("\n"))}
        />
      );
      break;
    case "number":
      control = (
        <Input
          id={id}
          type="number"
          value={text}
          required={field.required}
          onChange={(e) => onChange(e.target.value)}
        />
      );
      break;
    case "date":
      control = (
        <Input
          id={id}
          type="date"
          value={text.slice(0, 10)}
          onChange={(e) => onChange(e.target.value)}
        />
      );
      break;
    case "image":
    case "video":
      control = <MediaField id={id} kind={field.type} value={text} onChange={onChange} />;
      break;
    case "department":
      control = (
        <Select
          value={text === "" ? NONE : text}
          onValueChange={(v) => onChange(v === NONE ? null : v)}
        >
          <SelectTrigger id={id}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>Not assigned</SelectItem>
            {(departments.data ?? []).map((d: { id: string; name: string }) => (
              <SelectItem key={d.id} value={d.id}>
                {d.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
      break;
    default:
      control = (
        <Input
          id={id}
          value={text}
          required={field.required}
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }

  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>
        {field.label}
        {field.required ? <span className="text-destructive"> *</span> : null}
      </Label>
      {control}
      {field.help ? <p className="text-xs text-muted-foreground">{field.help}</p> : null}
    </div>
  );
}

/** Turns form values into what the database stores. */
export function toPayload(
  fields: Field[],
  values: Record<string, unknown>,
): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  for (const field of fields) {
    const raw = values[field.name];
    switch (field.type) {
      case "number": {
        const n = raw === "" || raw == null ? null : Number(raw);
        payload[field.name] =
          n == null || Number.isNaN(n) ? (field.required ? 0 : null) : Math.round(n);
        break;
      }
      case "boolean":
        payload[field.name] = raw === true;
        break;
      case "lines":
        payload[field.name] = (Array.isArray(raw) ? raw : [])
          .map((line) => String(line).trim())
          .filter((line) => line !== "");
        break;
      case "department":
        payload[field.name] = typeof raw === "string" && raw !== "" ? raw : null;
        break;
      case "date":
        if (typeof raw === "string" && raw !== "") payload[field.name] = raw;
        break;
      default:
        payload[field.name] = typeof raw === "string" ? raw.trim() : "";
    }
  }
  return payload;
}
