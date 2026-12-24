import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Reveal } from "@/components/motion";
import { AppointmentBand } from "@/components/site/blocks";
import { Arrow } from "@/components/site/cta";
import { PageHeader } from "@/components/site/page-header";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { departmentsQuery, siteQuery } from "@/lib/content.queries";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/specialities/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(departmentsQuery),
  head: () => ({
    meta: seo({
      title: "Medical Specialities",
      description:
        "Explore our medical departments, including cardiology, neurology, orthopaedics, oncology, paediatrics and emergency medicine.",
    }),
  }),
  component: SpecialitiesPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function SpecialitiesPage() {
  const { data: departments } = useSuspenseQuery(departmentsQuery);
  const { data: site } = useSuspenseQuery(siteQuery);
  return (
    <>
      <PageHeader
        eyebrow="Medical specialities"
        lines={["Specialist care,", "under one roof."]}
        intro="Each department has its own team of doctors and nurses. Choose a speciality to see its services, doctors and how to book."
      />
      <div className="container-x pb-24 lg:pb-36">
        {departments.length === 0 ? (
          <p className="border-t border-border py-16 text-muted-foreground">
            Departments will be listed here soon.
          </p>
        ) : (
          <ul className="grid gap-x-8 gap-y-16 md:grid-cols-2">
            {departments.map((d, i) => (
              <li key={d.id} className={i % 2 === 1 ? "md:mt-24" : ""}>
                <Reveal>
                  <Link to="/specialities/$slug" params={{ slug: d.slug }} className="group block">
                    <div className="overflow-hidden bg-secondary">
                      <img
                        src={d.image_url}
                        alt=""
                        loading={i < 2 ? "eager" : "lazy"}
                        decoding="async"
                        width={1536}
                        height={1024}
                        className="aspect-[3/2] w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="mt-6 flex items-baseline justify-between gap-6">
                      <h2 className="display-md text-navy transition-colors group-hover:text-teal-deep">
                        {d.name}
                      </h2>
                      <Arrow className="text-teal-deep" />
                    </div>
                    <p className="mt-3 max-w-md leading-relaxed text-muted-foreground">{d.summary}</p>
                  </Link>
                </Reveal>
              </li>
            ))}
          </ul>
        )}
      </div>
      <AppointmentBand emergencyPhone={site.settings.phone_emergency} />
    </>
  );
}
