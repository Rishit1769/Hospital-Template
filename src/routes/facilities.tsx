import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Reveal, RevealImage } from "@/components/motion";
import { AppointmentBand } from "@/components/site/blocks";
import { DemoTag } from "@/components/site/cta";
import { PageHeader } from "@/components/site/page-header";
import { siteQuery } from "@/lib/content.queries";
import { FACILITIES } from "@/lib/facilities";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/facilities")({
  head: () => ({
    meta: seo({
      title: "Facilities and Infrastructure",
      description:
        "Diagnostics, operating theatres, intensive care, patient rooms, laboratory and rehabilitation facilities at the hospital.",
    }),
  }),
  component: Facilities,
});

function Facilities() {
  const { data: site } = useSuspenseQuery(siteQuery);
  return (
    <>
      <PageHeader
        eyebrow="Facilities and infrastructure"
        lines={["Built for", "careful medicine."]}
        intro="The hospital is planned so that diagnosis, treatment and recovery happen close together, in spaces designed to be calm."
      >
        {site.settings.show_demo_notice ? (
          <DemoTag className="self-start text-muted-foreground">
            Descriptions to be confirmed by the hospital
          </DemoTag>
        ) : null}
      </PageHeader>
      <div className="container-x pb-24 lg:pb-36">
        <ol className="grid gap-20 lg:gap-32">
          {FACILITIES.map((f, i) => (
            <li key={f.id} id={f.id} className="grid-12 scroll-mt-28 items-center gap-y-8">
              <RevealImage
                src={f.image}
                alt=""
                parallax
                priority={i === 0}
                className={cn(
                  "col-span-12 aspect-[3/2] lg:col-span-7",
                  i % 2 === 1 && "lg:order-2 lg:col-start-6",
                )}
              />
              <Reveal
                className={cn(
                  "col-span-12 lg:col-span-4",
                  i % 2 === 1 ? "lg:order-1 lg:col-start-1" : "lg:col-start-9",
                )}
              >
                <p className="text-sm tabular-nums text-teal-deep">
                  {String(i + 1).padStart(2, "0")} · {f.label}
                </p>
                <h2 className="display-md mt-4 text-navy">{f.title}</h2>
                <p className="mt-5 leading-relaxed text-muted-foreground">{f.body}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
      <AppointmentBand emergencyPhone={site.settings.phone_emergency} />
    </>
  );
}
