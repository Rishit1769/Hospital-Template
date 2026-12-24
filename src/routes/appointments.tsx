import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { AppointmentForm } from "@/components/site/appointment-form";
import { PageHeader } from "@/components/site/page-header";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { doctorsQuery, siteQuery } from "@/lib/content.queries";
import { telHref } from "@/lib/format";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/appointments")({
  validateSearch: (s: Record<string, unknown>): { speciality?: string; doctor?: string } => {
    const speciality = s["speciality"];
    const doctor = s["doctor"];
    return {
      ...(typeof speciality === "string" && speciality !== "" ? { speciality } : {}),
      ...(typeof doctor === "string" && doctor !== "" ? { doctor } : {}),
    };
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(doctorsQuery),
  head: () => ({
    meta: seo({
      title: "Book an Appointment",
      description:
        "Request an appointment with a specialist. Our team will call you to confirm a date and time.",
    }),
  }),
  component: AppointmentsPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function AppointmentsPage() {
  const { data: doctors } = useSuspenseQuery(doctorsQuery);
  const { data: site } = useSuspenseQuery(siteQuery);
  const search = Route.useSearch();
  const s = site.settings;
  return (
    <>
      <PageHeader
        eyebrow="Appointment request"
        lines={["Request an", "appointment."]}
        intro="Tell us who you would like to see and when. Our appointments team will call you to confirm a time."
      />
      <div className="container-x grid-12 gap-y-14 pb-24 lg:pb-36">
        <div className="col-span-12 bg-surface p-6 sm:p-10 lg:col-span-7 lg:p-12">
          <AppointmentForm
            departments={site.departments}
            doctors={doctors}
            appointmentsPhone={s.phone_appointments}
            emergencyPhone={s.phone_emergency}
            initialSpeciality={search.speciality}
            initialDoctor={search.doctor}
          />
        </div>
        <aside className="col-span-12 grid content-start gap-10 lg:col-span-4 lg:col-start-9">
          <div>
            <h2 className="font-display text-xl tracking-[-0.02em] text-navy">What happens next</h2>
            <ol className="mt-5 grid gap-4 leading-relaxed text-muted-foreground">
              <li><span className="mr-3 text-sm tabular-nums text-teal-deep">01</span>We receive your request.</li>
              <li><span className="mr-3 text-sm tabular-nums text-teal-deep">02</span>Our appointments team calls you to agree a time.</li>
              <li><span className="mr-3 text-sm tabular-nums text-teal-deep">03</span>Your appointment is confirmed only after that call.</li>
            </ol>
          </div>
          <div>
            <h2 className="font-display text-xl tracking-[-0.02em] text-navy">Prefer to call?</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              Appointments:{" "}
              <a href={telHref(s.phone_appointments)} className="font-medium text-navy underline">
                {s.phone_appointments}
              </a>
            </p>
            <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">{s.opd_timings}</p>
          </div>
          <div className="border-l-2 border-emergency pl-5">
            <h2 className="font-display text-xl tracking-[-0.02em] text-navy">Is it an emergency?</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              Do not use this form. Call{" "}
              <a href={telHref(s.phone_emergency)} className="font-semibold text-emergency underline">
                {s.phone_emergency}
              </a>{" "}
              or come straight to the emergency entrance.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
