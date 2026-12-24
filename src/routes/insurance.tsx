import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { AppointmentBand, PlainList, Split } from "@/components/site/blocks";
import { DemoTag } from "@/components/site/cta";
import { PageHeader } from "@/components/site/page-header";
import { siteQuery } from "@/lib/content.queries";
import { telHref } from "@/lib/format";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/insurance")({
  head: () => ({
    meta: seo({
      title: "Insurance and TPA Information",
      description:
        "How cashless and reimbursement claims work at the hospital, and which documents to bring.",
    }),
  }),
  component: Insurance,
});

function Insurance() {
  const { data: site } = useSuspenseQuery(siteQuery);
  const s = site.settings;
  return (
    <>
      <PageHeader
        eyebrow="Insurance and TPA"
        lines={["Using your", "health insurance."]}
        intro="Our insurance desk helps you understand your cover and complete the paperwork, so you can concentrate on getting well."
      />
      <div className="container-x pb-20">
        <Split label="Insurers" title="Who we work with.">
          {s.show_demo_notice ? <DemoTag className="justify-self-start">To be confirmed</DemoTag> : null}
          <p>
            The list of insurers and third-party administrators accepted by the hospital will be
            published here once confirmed. Until then, please call the insurance desk to check
            whether your policy is accepted.
          </p>
        </Split>
        <Split label="Cashless treatment" title="How a cashless claim works.">
          <PlainList
            items={[
              "Tell the insurance desk about your policy before a planned admission, or as soon as possible in an emergency.",
              "We send a pre-authorisation request to your insurer or TPA.",
              "The insurer reviews the request and confirms what is covered.",
              "At discharge, you pay only for items your policy does not cover.",
            ]}
          />
          <p>Approval decisions and timelines are made by your insurer, not the hospital.</p>
        </Split>
        <Split label="Reimbursement" title="Paying first, claiming later.">
          <p>
            If cashless treatment is not available for your policy, you can pay the bill and claim
            from your insurer. We will give you the itemised bill, discharge summary and reports
            your insurer asks for.
          </p>
        </Split>
        <Split label="Documents" title="What to bring.">
          <PlainList
            items={[
              "Insurance or TPA card and policy number",
              "A government-issued photo identification",
              "Your doctor's admission advice",
              "Previous reports relating to the condition",
            ]}
          />
        </Split>
        <Split label="Help" title="Speak to the insurance desk.">
          <p>
            Call{" "}
            <a href={telHref(s.phone_general)} className="font-medium text-navy underline">
              {s.phone_general}
            </a>{" "}
            and ask for the insurance desk.
          </p>
        </Split>
      </div>
      <AppointmentBand emergencyPhone={s.phone_emergency} />
    </>
  );
}
