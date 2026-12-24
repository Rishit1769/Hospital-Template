import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PlainList, Split } from "@/components/site/blocks";
import { PageHeader } from "@/components/site/page-header";
import { siteQuery } from "@/lib/content.queries";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/careers")({
  head: () => ({
    meta: seo({
      title: "Careers",
      description:
        "Work with us: opportunities for doctors, nurses, allied health professionals and support staff.",
    }),
  }),
  component: Careers,
});

function Careers() {
  const { data: site } = useSuspenseQuery(siteQuery);
  const s = site.settings;
  return (
    <>
      <PageHeader
        eyebrow="Careers"
        lines={["Do the work", "you trained for."]}
        intro="We look for people who are good at what they do and kind while they do it."
        image="/media/urology.jpg"
        imageAlt="Two colleagues reviewing a case together"
      />
      <div className="container-x pb-24 lg:pb-36">
        <Split label="Who we hire" title="Roles across the hospital.">
          <PlainList
            items={[
              "Consultants and resident doctors",
              "Nursing staff",
              "Laboratory, imaging and pharmacy professionals",
              "Physiotherapists and allied health staff",
              "Front desk, billing and administration",
            ]}
          />
        </Split>
        <Split label="Current openings" title="Open positions.">
          <p>
            There are no openings listed at the moment. Positions will be published here as they
            become available.
          </p>
        </Split>
        <Split label="Apply" title="Send us your details.">
          <p>
            You are welcome to write to us with your CV and the role you are interested in at{" "}
            <a href={`mailto:${s.email_general}?subject=Careers`} className="font-medium text-navy underline">
              {s.email_general}
            </a>
            .
          </p>
        </Split>
      </div>
    </>
  );
}
