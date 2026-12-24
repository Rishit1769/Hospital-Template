import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { AppointmentBand, PlainList, Split } from "@/components/site/blocks";
import { Arrow, cta } from "@/components/site/cta";
import { DoctorGrid } from "@/components/site/doctors";
import { PageHeader } from "@/components/site/page-header";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { departmentQuery, siteQuery } from "@/lib/content.queries";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/specialities/$slug")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(departmentQuery(params.slug)),
  head: ({ loaderData }) => {
    const d = loaderData?.department;
    if (!d) return { meta: [{ title: "Speciality" }, { name: "robots", content: "noindex" }] };
    return {
      meta: seo({
        title: d.seo_title || d.name,
        description: d.seo_description || d.summary,
      }),
    };
  },
  component: SpecialityPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function SpecialityPage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(departmentQuery(slug));
  const { data: site } = useSuspenseQuery(siteQuery);
  const { department: d, doctors } = data;
  return (
    <>
      <PageHeader
        eyebrow="Speciality"
        lines={[d.name]}
        intro={d.tagline || d.summary}
        image={d.image_url}
        imageAlt=""
      >
        <Link
          to="/appointments"
          search={{ speciality: d.slug }}
          className={`${cta({ variant: "teal" })} self-start`}
        >
          Book in {d.name}
          <Arrow />
        </Link>
      </PageHeader>
      <div className="container-x pb-20">
        <Split label="About the department" title="Our approach.">
          <p className="lede text-foreground">{d.summary}</p>
          {d.description.split(/\n{2,}/).map((p) => (
            <p key={p.slice(0, 40)}>{p}</p>
          ))}
        </Split>
        {d.services.length > 0 ? (
          <Split label="Services" title="What we provide.">
            <PlainList items={d.services} />
          </Split>
        ) : null}
        {d.conditions.length > 0 ? (
          <Split label="Conditions" title="What we commonly see.">
            <PlainList items={d.conditions} />
          </Split>
        ) : null}
      </div>
      <section className="bg-surface py-20 lg:py-28">
        <div className="container-x">
          <p className="eyebrow text-teal-deep">Doctors</p>
          <h2 className="display-md mt-4 text-navy">{d.name} specialists</h2>
          <div className="mt-12">
            {doctors.length > 0 ? (
              <DoctorGrid doctors={doctors} />
            ) : (
              <p className="border-t border-border py-12 text-muted-foreground">
                Doctors for this department will be listed here soon. To book, send an appointment
                request and our team will guide you.
              </p>
            )}
          </div>
        </div>
      </section>
      <AppointmentBand emergencyPhone={site.settings.phone_emergency} />
    </>
  );
}
