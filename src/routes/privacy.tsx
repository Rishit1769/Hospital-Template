import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Split } from "@/components/site/blocks";
import { DemoTag } from "@/components/site/cta";
import { PageHeader } from "@/components/site/page-header";
import { siteQuery } from "@/lib/content.queries";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: seo({
      title: "Privacy Policy",
      description:
        "How the hospital website collects, uses and protects the information you share with us.",
    }),
  }),
  component: Privacy,
});

function Privacy() {
  const { data: site } = useSuspenseQuery(siteQuery);
  const s = site.settings;
  return (
    <>
      <PageHeader
        eyebrow="Privacy Policy"
        lines={["Your information,", "handled with care."]}
        intro="This page explains what this website collects and why."
      >
        <DemoTag className="self-start text-muted-foreground">
          Draft: to be reviewed by the hospital's legal adviser
        </DemoTag>
      </PageHeader>
      <div className="container-x pb-24 lg:pb-36">
        <Split title="What we collect.">
          <p>
            When you send an appointment request we collect the patient's <strong>name</strong>,{" "}
            <strong>phone number</strong>, <strong>email address</strong> (if you give one), the{" "}
            <strong>speciality and doctor</strong> you prefer, and your{" "}
            <strong>preferred date and time</strong>.
          </p>
          <p>
            We do not ask for medical history, symptoms or reports through this website. Please do
            not send them through the form.
          </p>
        </Split>
        <Split title="Why we collect it.">
          <p>
            We use these details only to contact you about your appointment request and to arrange
            your visit. We do not use them for marketing, and we do not sell or rent them.
          </p>
        </Split>
        <Split title="Who can see it.">
          <p>
            Appointment requests are visible only to authorised hospital staff who sign in to a
            protected staff area. They are never shown on the public website.
          </p>
        </Split>
        <Split title="How long we keep it.">
          <p>
            Requests are kept for as long as needed to arrange your appointment and to meet the
            hospital's record-keeping obligations, and are then deleted.
          </p>
        </Split>
        <Split title="Your choices.">
          <p>
            You can ask us to correct or delete the details you submitted by writing to{" "}
            <a href={`mailto:${s.email_general}`} className="font-medium text-navy underline">
              {s.email_general}
            </a>
            .
          </p>
        </Split>
        <Split title="Maps and third parties.">
          <p>
            Our contact page shows a map provided by Google. When the map loads, Google may receive
            technical information such as your IP address under its own privacy policy.
          </p>
        </Split>
      </div>
    </>
  );
}
