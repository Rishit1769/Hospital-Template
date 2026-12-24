import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ContactDetails, HospitalMap } from "@/components/home/sections";
import { Arrow, cta, DemoTag } from "@/components/site/cta";
import { PageHeader } from "@/components/site/page-header";
import { siteQuery } from "@/lib/content.queries";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: seo({
      title: "Contact and Location",
      description:
        "Address, directions, phone numbers, OPD timings and email for the hospital in Jaipur.",
    }),
  }),
  component: Contact,
});

function Contact() {
  const { data: site } = useSuspenseQuery(siteQuery);
  const s = site.settings;
  return (
    <>
      <PageHeader
        eyebrow="Contact and location"
        lines={["We're here", "when you need us."]}
        intro="Call, write or visit. For appointments, the quickest way is to send a request and we will call you back."
      >
        <Link to="/appointments" className={`${cta({ variant: "teal" })} self-start`}>
          Book an Appointment
          <Arrow />
        </Link>
      </PageHeader>
      <div className="container-x grid-12 gap-y-12 pb-24 lg:pb-36">
        <div className="col-span-12 lg:col-span-5">
          <ContactDetails settings={s} />
          {s.show_demo_notice ? (
            <DemoTag className="mt-6 text-muted-foreground">Contact details to be verified</DemoTag>
          ) : null}
        </div>
        <div className="col-span-12 lg:col-span-6 lg:col-start-7">
          <HospitalMap settings={s} className="h-[26rem] lg:h-full lg:min-h-[34rem]" />
        </div>
      </div>
    </>
  );
}
