import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { MaskLines } from "@/components/motion";
import { AppointmentBand } from "@/components/site/blocks";
import { Arrow, cta, DemoTag, textLink } from "@/components/site/cta";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { doctorQuery, siteQuery } from "@/lib/content.queries";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/doctors/$slug")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(doctorQuery(params.slug)),
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Doctor profile" }, { name: "robots", content: "noindex" }] };
    const dept = loaderData.department?.name;
    return {
      meta: [
        ...seo({
          title: dept ? `${loaderData.name}, ${dept}` : loaderData.name,
          description: `${loaderData.name}${loaderData.qualifications ? `, ${loaderData.qualifications}` : ""}. View consultation availability and request an appointment.`,
          type: "profile",
        }),
        ...(loaderData.is_demo ? [{ name: "robots", content: "noindex" }] : []),
      ],
    };
  },
  component: DoctorPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function DoctorPage() {
  const { slug } = Route.useParams();
  const { data: d } = useSuspenseQuery(doctorQuery(slug));
  const { data: site } = useSuspenseQuery(siteQuery);
  const row = "grid gap-1 border-b border-border py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6";
  const term = "eyebrow pt-1 text-muted-foreground";
  return (
    <>
      <section className="container-x grid-12 gap-y-12 pt-12 pb-24 lg:pt-20 lg:pb-36">
        <div className="col-span-12 md:col-span-5 lg:col-span-4">
          <div className="fade-up overflow-hidden bg-secondary">
            {d.image_url ? (
              <img
                src={d.image_url}
                alt={`Portrait of ${d.name}`}
                fetchPriority="high"
                width={900}
                height={1125}
                className="aspect-[4/5] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[4/5] items-center justify-center font-display text-7xl text-muted-foreground">
                {d.name.replace(/^Dr\.?\s*/i, "").charAt(0)}
              </div>
            )}
          </div>
        </div>
        <div className="col-span-12 md:col-span-7 lg:col-span-7 lg:col-start-6">
          <Link to="/doctors" className={textLink}>
            <span className="link-line">All doctors</span>
          </Link>
          {d.is_demo ? (
            <p className="mt-6">
              <DemoTag className="text-muted-foreground">Demonstration profile</DemoTag>
            </p>
          ) : null}
          <p className="eyebrow mt-6 text-teal-deep">
            {[d.designation, d.department?.name].filter(Boolean).join(" · ")}
          </p>
          <MaskLines as="h1" immediate lines={[d.name]} className="display-lg mt-4 text-navy" />
          <p className="lede mt-4 text-muted-foreground">{d.qualifications}</p>

          <dl className="mt-10 border-t border-border">
            {d.department ? (
              <div className={row}>
                <dt className={term}>Speciality</dt>
                <dd>
                  <Link
                    to="/specialities/$slug"
                    params={{ slug: d.department.slug }}
                    className="link-line text-teal-deep"
                  >
                    {d.department.name}
                  </Link>
                </dd>
              </div>
            ) : null}
            {d.years_experience != null ? (
              <div className={row}>
                <dt className={term}>Experience</dt>
                <dd>{d.years_experience} years</dd>
              </div>
            ) : null}
            {d.availability ? (
              <div className={row}>
                <dt className={term}>Consultation</dt>
                <dd>{d.availability}</dd>
              </div>
            ) : null}
            {d.languages.length > 0 ? (
              <div className={row}>
                <dt className={term}>Languages</dt>
                <dd>{d.languages.join(", ")}</dd>
              </div>
            ) : null}
          </dl>

          {d.bio ? (
            <div className="mt-10 grid max-w-2xl gap-5 leading-relaxed text-muted-foreground">
              {d.bio.split(/\n{2,}/).map((p) => (
                <p key={p.slice(0, 40)}>{p}</p>
              ))}
            </div>
          ) : null}

          <Link
            to="/appointments"
            search={{ doctor: d.slug }}
            className={`${cta({ variant: "teal", size: "lg" })} mt-10`}
          >
            Book Appointment
            <Arrow />
          </Link>
        </div>
      </section>
      <AppointmentBand emergencyPhone={site.settings.phone_emergency} />
    </>
  );
}
