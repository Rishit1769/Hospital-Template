import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Split } from "@/components/site/blocks";
import { DemoTag } from "@/components/site/cta";
import { PageHeader } from "@/components/site/page-header";
import { siteQuery } from "@/lib/content.queries";
import { telHref } from "@/lib/format";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: seo({
      title: "Terms and Conditions",
      description: "The terms that apply when you use the hospital's website.",
    }),
  }),
  component: Terms,
});

function Terms() {
  const { data: site } = useSuspenseQuery(siteQuery);
  const s = site.settings;
  return (
    <>
      <PageHeader
        eyebrow="Terms and Conditions"
        lines={["Using this", "website."]}
        intro="Please read these terms. By using the website you agree to them."
      >
        <DemoTag className="self-start text-muted-foreground">
          Draft: to be reviewed by the hospital's legal adviser
        </DemoTag>
      </PageHeader>
      <div className="container-x pb-24 lg:pb-36">
        <Split title="Information, not medical advice.">
          <p>
            The content on this website is general information. It is not medical advice, a
            diagnosis or a treatment plan, and it does not replace a consultation with a doctor.
          </p>
        </Split>
        <Split title="Emergencies.">
          <p>
            This website is not a way to get emergency help. In an emergency, call{" "}
            <a href={telHref(s.phone_emergency)} className="font-semibold text-emergency underline">
              {s.phone_emergency}
            </a>{" "}
            or your local emergency number.
          </p>
        </Split>
        <Split title="Appointment requests.">
          <p>
            Sending a request through this website does not confirm an appointment. An appointment
            is confirmed only when the hospital's team has contacted you and agreed a date and
            time.
          </p>
        </Split>
        <Split title="Accuracy.">
          <p>
            We work to keep information such as doctors' availability, services and timings up to
            date, but it may change without notice. Please confirm important details with the
            hospital.
          </p>
        </Split>
        <Split title="Content and links.">
          <p>
            Text and images on this website belong to {s.hospital_name} or are used with
            permission. Links to other websites are provided for convenience; we are not
            responsible for their content.
          </p>
        </Split>
      </div>
    </>
  );
}
