import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { AppointmentBand } from "@/components/site/blocks";
import {
  ALL_SPECIALITIES,
  DoctorFilters,
  DoctorGrid,
  filterDoctors,
} from "@/components/site/doctors";
import { PageHeader } from "@/components/site/page-header";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { doctorsQuery, siteQuery } from "@/lib/content.queries";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/doctors/")({
  validateSearch: (s: Record<string, unknown>): { q?: string; speciality?: string } => {
    const q = s["q"];
    const speciality = s["speciality"];
    return {
      ...(typeof q === "string" && q !== "" ? { q: q.slice(0, 80) } : {}),
      ...(typeof speciality === "string" && speciality !== "" ? { speciality } : {}),
    };
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(doctorsQuery),
  head: () => ({
    meta: seo({
      title: "Our Doctors",
      description: "Find a doctor by name or speciality and request an appointment.",
    }),
  }),
  component: DoctorsPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function DoctorsPage() {
  const { data: doctors } = useSuspenseQuery(doctorsQuery);
  const { data: site } = useSuspenseQuery(siteQuery);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const q = search.q ?? "";
  const speciality = search.speciality ?? ALL_SPECIALITIES;
  const shown = filterDoctors(doctors, q, speciality);

  function update(next: { q: string; speciality: string }) {
    void navigate({
      to: ".",
      replace: true,
      resetScroll: false,
      search: {
        ...(next.q !== "" ? { q: next.q } : {}),
        ...(next.speciality !== ALL_SPECIALITIES ? { speciality: next.speciality } : {}),
      },
    });
  }

  return (
    <>
      <PageHeader
        eyebrow="Our doctors"
        lines={["Find the right", "specialist."]}
        intro="Search by name, or choose a speciality to see the doctors who consult in that department."
      />
      <div className="container-x pb-24 lg:pb-36">
        <DoctorFilters
          q={q}
          speciality={speciality}
          departments={site.departments}
          onQ={(value) => update({ q: value, speciality })}
          onSpeciality={(value) => update({ q, speciality: value })}
        />
        <p className="mt-8 text-sm text-muted-foreground" aria-live="polite">
          {shown.length} {shown.length === 1 ? "doctor" : "doctors"}
        </p>
        <div className="mt-8">
          <DoctorGrid doctors={shown} />
        </div>
      </div>
      <AppointmentBand emergencyPhone={site.settings.phone_emergency} />
    </>
  );
}
