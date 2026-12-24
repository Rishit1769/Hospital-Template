import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { AppointmentBand, PlainList, Split } from "@/components/site/blocks";
import { Arrow, textLink } from "@/components/site/cta";
import { PageHeader } from "@/components/site/page-header";
import { siteQuery } from "@/lib/content.queries";
import { telHref } from "@/lib/format";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/patient-services")({
  head: () => ({
    meta: seo({
      title: "Patient Services",
      description:
        "Information for patients and families: outpatient visits, admission, what to bring, visiting, billing and medical records.",
    }),
  }),
  component: PatientServices,
});

function PatientServices() {
  const { data: site } = useSuspenseQuery(siteQuery);
  const s = site.settings;
  return (
    <>
      <PageHeader
        eyebrow="Patient services"
        lines={["Information for", "patients and families."]}
        intro="What to expect before, during and after your time with us. If something is unclear, please ask: our front desk is here to help."
        image="/media/patient-room.jpg"
        imageAlt="A private patient room"
      />
      <div className="container-x pb-20">
        <Split label="Outpatient visits" title="Seeing a doctor.">
          <p>
            Request an appointment online or by phone. Please arrive a little early for
            registration, and bring previous reports and a list of your current medicines.
          </p>
          <p className="whitespace-pre-line text-foreground">{s.opd_timings}</p>
          <Link to="/appointments" className={textLink}>
            <span className="link-line">Request an appointment</span>
            <Arrow />
          </Link>
        </Split>
        <Split label="Admission" title="Staying in hospital.">
          <p>Your doctor's team will explain why admission is advised and what it involves.</p>
          <PlainList
            items={[
              "A form of identification",
              "Previous medical reports and prescriptions",
              "Your regular medicines, in their original packaging",
              "Insurance or TPA card, if you have one",
              "Comfortable clothing and basic toiletries",
            ]}
          />
        </Split>
        <Split label="Visitors" title="Family and friends.">
          <p>
            Family support helps recovery. To protect patients' rest and safety, visiting may be
            limited in some areas, such as intensive care. The ward team will tell you the
            arrangements for your ward.
          </p>
        </Split>
        <Split label="Billing" title="Costs and payment.">
          <p>
            Our billing desk can give you an estimate before a planned admission and will explain
            your bill at discharge. If you are insured, see our insurance information.
          </p>
          <Link to="/insurance" className={textLink}>
            <span className="link-line">Insurance and TPA information</span>
            <Arrow />
          </Link>
        </Split>
        <Split label="Medical records" title="Your reports.">
          <p>
            You are entitled to copies of your reports and discharge summary. Please ask at the
            front desk; for privacy, records are released only to the patient or an authorised
            person.
          </p>
        </Split>
        <Split label="Questions" title="Talk to us.">
          <p>
            General enquiries:{" "}
            <a href={telHref(s.phone_general)} className="font-medium text-navy underline">
              {s.phone_general}
            </a>
          </p>
        </Split>
      </div>
      <AppointmentBand emergencyPhone={s.phone_emergency} />
    </>
  );
}
