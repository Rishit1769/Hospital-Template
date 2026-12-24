import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { RevealImage } from "@/components/motion";
import { AppointmentBand, Split } from "@/components/site/blocks";
import { PageHeader } from "@/components/site/page-header";
import { siteQuery } from "@/lib/content.queries";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: seo({
      title: "About the Hospital",
      description:
        "Our philosophy of care: specialist expertise, patient safety and compassion, brought together in one hospital in Jaipur.",
    }),
  }),
  component: About,
});

function About() {
  const { data: site } = useSuspenseQuery(siteQuery);
  const s = site.settings;
  return (
    <>
      <PageHeader
        eyebrow="About the hospital"
        lines={["Healthcare built", "around you."]}
        intro={`${s.hospital_name} is a multispeciality hospital in ${s.city}, organised around a simple idea: good medicine and kindness belong together.`}
        image={s.about_image_url}
        imageAlt={`The ${s.hospital_name} building`}
      />
      <div className="container-x pb-12">
        <Split label="Our philosophy" title="Care that starts by listening.">
          <p>
            People come to hospital at uncertain moments. We try to remove as much of that
            uncertainty as we can: by explaining what is happening, by involving families, and by
            making sure every patient knows who is responsible for their care.
          </p>
          <p>
            Consultations are given the time they need. Decisions are made with you, not for you.
          </p>
        </Split>
        <Split label="Medical expertise" title="Specialists who work as one team.">
          <p>
            Our departments cover {site.departments.length} specialities, from cardiology and
            neurology to paediatrics and emergency medicine. Doctors from different specialities
            review complex cases together, so a patient with more than one condition receives one
            coordinated plan.
          </p>
        </Split>
        <Split label="Patient safety" title="Careful routines, every time.">
          <p>
            Safety depends on habits: confirming identity before every procedure, checking
            medicines twice, keeping clinical areas scrupulously clean, and speaking up when
            something looks wrong. We ask patients and families to do the same.
          </p>
        </Split>
        <Split label="Compassionate care" title="Dignity in the small things.">
          <p>
            A quiet room, a clear explanation, a nurse who remembers your name. These things are
            not extras; they are part of treatment, and they are how we expect to be judged.
          </p>
        </Split>
      </div>
      <div className="container-x grid-12 gap-y-6 pb-24 lg:pb-36">
        <RevealImage src="/media/lobby.jpg" alt="The hospital reception" className="col-span-12 aspect-[3/2] md:col-span-7" />
        <RevealImage src="/media/patient-room.jpg" alt="A private patient room" parallax className="col-span-12 aspect-[3/2] md:col-span-5 md:mt-24 md:aspect-[4/5]" />
      </div>
      <AppointmentBand emergencyPhone={s.phone_emergency} />
    </>
  );
}
