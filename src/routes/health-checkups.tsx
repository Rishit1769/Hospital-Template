import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Reveal } from "@/components/motion";
import { AppointmentBand } from "@/components/site/blocks";
import { Arrow, textLink } from "@/components/site/cta";
import { PageHeader } from "@/components/site/page-header";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { packagesQuery, siteQuery } from "@/lib/content.queries";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/health-checkups")({
  loader: ({ context }) => context.queryClient.ensureQueryData(packagesQuery),
  head: () => ({
    meta: seo({
      title: "Health Checkup Packages",
      description:
        "Preventive health checkup packages for adults, women, seniors and heart health, each reviewed by a doctor.",
    }),
  }),
  component: Checkups,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Checkups() {
  const { data: packages } = useSuspenseQuery(packagesQuery);
  const { data: site } = useSuspenseQuery(siteQuery);
  return (
    <>
      <PageHeader
        eyebrow="Health checkup packages"
        lines={["Look after your", "health early."]}
        intro="A checkup is a planned look at your health while you feel well. Each package ends with a doctor explaining your results."
      />
      <div className="container-x pb-24 lg:pb-36">
        {packages.length === 0 ? (
          <p className="border-t border-border py-16 text-muted-foreground">
            Checkup packages will be listed here soon. Please call us for current options.
          </p>
        ) : (
          <ul>
            {packages.map((p, i) => (
              <li key={p.id} className="border-t border-border last:border-b">
                <Reveal className="grid-12 gap-y-6 py-12 lg:py-16">
                  <div className="col-span-12 lg:col-span-5">
                    <p className="text-sm tabular-nums text-teal-deep">{String(i + 1).padStart(2, "0")}</p>
                    <h2 className="display-md mt-3 text-navy">{p.name}</h2>
                    <p className="eyebrow mt-4 text-muted-foreground">{p.audience}</p>
                    <p className="mt-5 max-w-md leading-relaxed text-muted-foreground">{p.summary}</p>
                    <p className="mt-6 font-medium text-navy">{p.price_label}</p>
                    <Link to="/appointments" className={`${textLink} mt-4`}>
                      <span className="link-line">Enquire about this package</span>
                      <Arrow />
                    </Link>
                  </div>
                  <div className="col-span-12 lg:col-span-6 lg:col-start-7">
                    <p className="eyebrow text-muted-foreground">Includes</p>
                    <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
                      {p.includes.map((item) => (
                        <li key={item} className="flex gap-3 border-b border-border py-3 text-[0.9375rem]">
                          <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 bg-teal" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-10 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Package contents and prices are confirmed at the time of booking. A checkup does not
          replace seeing a doctor about symptoms you already have.
        </p>
      </div>
      <AppointmentBand emergencyPhone={site.settings.phone_emergency} />
    </>
  );
}
