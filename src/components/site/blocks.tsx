import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Reveal } from "@/components/motion";
import { telHref } from "@/lib/format";
import { Arrow, cta } from "./cta";

/** A closing band that keeps appointment and emergency access on every page. */
export function AppointmentBand({ emergencyPhone }: { emergencyPhone: string }) {
  return (
    <section className="bg-navy py-20 text-navy-foreground lg:py-28">
      <div className="container-x grid-12 items-end gap-y-10">
        <p className="display-lg col-span-12 lg:col-span-7">Ready to see a specialist?</p>
        <div className="col-span-12 flex flex-col gap-5 lg:col-span-4 lg:col-start-9">
          <Link to="/appointments" className={cta({ variant: "teal", size: "lg" })}>
            Book an Appointment
            <Arrow />
          </Link>
          <p className="text-sm text-navy-foreground/70">
            In an emergency, call{" "}
            <a href={telHref(emergencyPhone)} className="font-semibold text-navy-foreground underline">
              {emergencyPhone}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}

/** A two-column editorial block: a short heading on the left, content on the right. */
export function Split({
  label,
  title,
  children,
}: {
  label?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="grid-12 gap-y-6 border-t border-border py-12 lg:py-16">
      <div className="col-span-12 lg:col-span-4">
        {label ? <p className="eyebrow mb-3 text-teal-deep">{label}</p> : null}
        <h2 className="display-md max-w-[16ch] text-navy">{title}</h2>
      </div>
      <Reveal className="col-span-12 grid max-w-2xl gap-5 leading-relaxed text-muted-foreground lg:col-span-7 lg:col-start-6 [&_strong]:font-medium [&_strong]:text-foreground">
        {children}
      </Reveal>
    </div>
  );
}

export function PlainList({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-0 border-t border-border text-foreground">
      {items.map((item) => (
        <li key={item} className="flex gap-4 border-b border-border py-3.5">
          <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 bg-teal" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
