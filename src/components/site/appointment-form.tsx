import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { appointmentSchema, TIME_SLOTS } from "@/lib/appointment-schema";
import { submitAppointmentRequest } from "@/lib/appointments.functions";
import type { DepartmentLink, DoctorCard } from "@/lib/content.types";
import { telHref } from "@/lib/format";
import { cta } from "./cta";

type FieldName =
  | "patientName"
  | "phone"
  | "email"
  | "speciality"
  | "doctor"
  | "preferredDate"
  | "preferredTime"
  | "consent";

const ANY_DOCTOR = "any";
const control = "h-12 rounded-sm border-input bg-surface text-base md:text-sm";

function Field({
  id,
  label,
  optional = false,
  error,
  children,
  className,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error: string | undefined;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <Label htmlFor={id} className="mb-2 block text-sm font-medium text-navy">
        {label}
        {optional ? <span className="font-normal text-muted-foreground"> (optional)</span> : null}
      </Label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function AppointmentForm({
  departments,
  doctors,
  appointmentsPhone,
  emergencyPhone,
  initialSpeciality,
  initialDoctor,
}: {
  departments: DepartmentLink[];
  doctors: DoctorCard[];
  appointmentsPhone: string;
  emergencyPhone: string;
  initialSpeciality?: string | undefined;
  initialDoctor?: string | undefined;
}) {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const presetDoctor = doctors.find((d) => d.slug === initialDoctor);
  const presetSpeciality =
    presetDoctor?.department?.name ??
    departments.find((d) => d.slug === initialSpeciality)?.name ??
    "";

  const [patientName, setPatientName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [speciality, setSpeciality] = useState(presetSpeciality);
  const [doctor, setDoctor] = useState(presetDoctor?.slug ?? ANY_DOCTOR);
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [consent, setConsent] = useState(false);
  const [company, setCompany] = useState("");
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [minDate, setMinDate] = useState<string | undefined>(undefined);
  const startedAt = useRef(0);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
    setMinDate(local.toISOString().slice(0, 10));
  }, []);

  const doctorOptions = useMemo(
    () => doctors.filter((d) => speciality === "" || d.department?.name === speciality),
    [doctors, speciality],
  );

  const send = useServerFn(submitAppointmentRequest);
  const mutation = useMutation({
    mutationFn: send,
    onSettled: () => statusRef.current?.focus(),
  });

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (mutation.isPending) return;
    const chosenDoctor = doctors.find((d) => d.slug === doctor);
    const parsed = appointmentSchema.safeParse({
      patientName,
      phone,
      email,
      speciality,
      doctor: chosenDoctor?.name ?? "",
      preferredDate,
      preferredTime,
      consent,
    });
    if (!parsed.success) {
      const next: Partial<Record<FieldName, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as FieldName | undefined;
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      const first = Object.keys(next)[0];
      if (first) document.getElementById(id(first))?.focus();
      return;
    }
    setErrors({});
    mutation.mutate({
      data: { ...parsed.data, company, elapsedMs: Date.now() - startedAt.current },
    });
  }

  if (mutation.isSuccess && mutation.data.ok) {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="outline-hidden">
        <p className="eyebrow text-teal-deep">Request received</p>
        <h3 className="display-md mt-4 text-navy">Thank you. We have your request.</h3>
        <p className="mt-5 max-w-lg leading-relaxed text-muted-foreground">
          This is a request, not a confirmed appointment. The hospital's appointments team will
          contact you on the phone number you gave to confirm a date and time.
        </p>
        <p className="mt-4 max-w-lg leading-relaxed text-muted-foreground">
          If your concern is urgent, please do not wait: call{" "}
          <a href={telHref(emergencyPhone)} className="font-medium text-emergency underline">
            {emergencyPhone}
          </a>
          .
        </p>
        <button
          type="button"
          className={`${cta({ variant: "outline" })} mt-8`}
          onClick={() => {
            mutation.reset();
            setPatientName("");
            setPhone("");
            setEmail("");
            setPreferredDate("");
            setPreferredTime("");
            setConsent(false);
            startedAt.current = Date.now();
          }}
        >
          Make another request
        </button>
      </div>
    );
  }

  const failed = mutation.isError || (mutation.isSuccess && !mutation.data.ok);
  const described = (name: FieldName) =>
    errors[name] ? { "aria-invalid": true, "aria-describedby": `${id(name)}-error` } : {};

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 sm:grid-cols-2">
      <Field id={id("patientName")} label="Patient name" error={errors.patientName} className="sm:col-span-2">
        <Input
          id={id("patientName")}
          className={control}
          autoComplete="name"
          maxLength={100}
          value={patientName}
          onChange={(e) => setPatientName(e.target.value)}
          {...described("patientName")}
        />
      </Field>
      <Field id={id("phone")} label="Phone number" error={errors.phone}>
        <Input
          id={id("phone")}
          className={control}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={20}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          {...described("phone")}
        />
      </Field>
      <Field id={id("email")} label="Email address" optional error={errors.email}>
        <Input
          id={id("email")}
          className={control}
          type="email"
          autoComplete="email"
          maxLength={200}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          {...described("email")}
        />
      </Field>
      <Field id={id("speciality")} label="Preferred speciality" error={errors.speciality}>
        <Select
          value={speciality}
          onValueChange={(v) => {
            setSpeciality(v);
            const current = doctors.find((d) => d.slug === doctor);
            if (current && current.department?.name !== v) setDoctor(ANY_DOCTOR);
          }}
        >
          <SelectTrigger id={id("speciality")} className={control} {...described("speciality")}>
            <SelectValue placeholder="Choose a speciality" />
          </SelectTrigger>
          <SelectContent>
            {departments.map((d) => (
              <SelectItem key={d.id} value={d.name}>
                {d.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Field id={id("doctor")} label="Preferred doctor" optional error={errors.doctor}>
        <Select value={doctor} onValueChange={setDoctor}>
          <SelectTrigger id={id("doctor")} className={control}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY_DOCTOR}>No preference</SelectItem>
            {doctorOptions.map((d) => (
              <SelectItem key={d.id} value={d.slug}>
                {d.name}
                {d.department ? ` · ${d.department.name}` : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Field id={id("preferredDate")} label="Preferred date" error={errors.preferredDate}>
        <Input
          id={id("preferredDate")}
          className={control}
          type="date"
          min={minDate}
          value={preferredDate}
          onChange={(e) => setPreferredDate(e.target.value)}
          {...described("preferredDate")}
        />
      </Field>
      <Field id={id("preferredTime")} label="Preferred time" error={errors.preferredTime}>
        <Select value={preferredTime} onValueChange={setPreferredTime}>
          <SelectTrigger id={id("preferredTime")} className={control} {...described("preferredTime")}>
            <SelectValue placeholder="Choose a time" />
          </SelectTrigger>
          <SelectContent>
            {TIME_SLOTS.map((slot) => (
              <SelectItem key={slot} value={slot}>
                {slot}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      {/* Left empty by people; filled by automated spam. */}
      <div className="absolute -left-[9999px] size-px overflow-hidden" aria-hidden="true">
        <label>
          Company
          <input
            tabIndex={-1}
            autoComplete="off"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </label>
      </div>

      <div className="sm:col-span-2">
        <div className="flex items-start gap-3">
          <Checkbox
            id={id("consent")}
            checked={consent}
            onCheckedChange={(v) => setConsent(v === true)}
            className="mt-0.5 size-5 rounded-sm"
            {...described("consent")}
          />
          <Label htmlFor={id("consent")} className="text-sm leading-relaxed font-normal text-muted-foreground">
            I agree that the hospital may use these details to contact me about this appointment
            request, as described in the{" "}
            <Link to="/privacy" className="text-teal-deep underline">
              Privacy Policy
            </Link>
            .
          </Label>
        </div>
        {errors.consent ? (
          <p id={`${id("consent")}-error`} className="mt-2 text-sm text-destructive">
            {errors.consent}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <button type="submit" disabled={mutation.isPending} className={cta({ variant: "teal", size: "lg" })}>
          {mutation.isPending ? (
            <>
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              Sending request…
            </>
          ) : (
            "Request Appointment"
          )}
        </button>
        <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
          Please do not include medical details. This form requests an appointment; it does not
          confirm one.
        </p>
      </div>

      <div ref={statusRef} tabIndex={-1} className="outline-hidden sm:col-span-2" role="alert">
        {failed ? (
          <p className="border-l-2 border-destructive pl-4 text-sm leading-relaxed text-destructive">
            We could not send your request. Please try again, or call{" "}
            <a href={telHref(appointmentsPhone)} className="font-medium underline">
              {appointmentsPhone}
            </a>
            .
          </p>
        ) : null}
      </div>
    </form>
  );
}
