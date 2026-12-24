import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { RevealImage } from "@/components/motion";
import { PlainList, Split } from "@/components/site/blocks";
import { Arrow, textLink } from "@/components/site/cta";
import { siteQuery } from "@/lib/content.queries";
import { telHref } from "@/lib/format";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/emergency")({
  head: () => ({
    meta: seo({
      title: "Emergency Services",
      description:
        "How to reach our emergency department, when to come, and what to expect when you arrive.",
    }),
  }),
  component: Emergency,
});

function Emergency() {
  const { data: site } = useSuspenseQuery(siteQuery);
  const s = site.settings;
  return (
    <>
      <section className="bg-navy text-navy-foreground">
        <div className="container-x grid-12 gap-y-10 py-16 lg:py-24">
          <div className="col-span-12 lg:col-span-7">
            <p className="eyebrow fade-up text-navy-foreground/70">Emergency services</p>
            <h1 className="display-lg fade-up mt-6" style={{ animationDelay: "100ms" }}>
              If it's an emergency, call now.
            </h1>
            <a
              href={telHref(s.phone_emergency)}
              className="fade-up mt-10 inline-block font-display text-[clamp(2.25rem,6vw,5rem)] leading-none font-medium tracking-[-0.03em] tabular-nums underline decoration-1 underline-offset-8"
              style={{ animationDelay: "220ms" }}
            >
              {s.phone_emergency}
            </a>
            <p className="mt-8 max-w-lg leading-relaxed text-navy-foreground/75">
              If someone's life may be at risk, call your local emergency number or come straight
              to the emergency entrance. This website cannot give medical advice and is not a
              substitute for emergency care.
            </p>
          </div>
          <RevealImage
            src="/media/emergency.jpg"
            alt="The emergency department entrance"
            priority
            className="col-span-12 aspect-[4/3] lg:col-span-4 lg:col-start-9 lg:aspect-[4/5]"
          />
        </div>
      </section>
      <div className="container-x py-12 lg:py-20">
        <Split label="When to come" title="Signs that need urgent attention.">
          <PlainList
            items={[
              "Chest pain or pressure, especially with sweating or breathlessness",
              "Sudden weakness, drooping of the face, or difficulty speaking",
              "Severe difficulty breathing",
              "Heavy bleeding that will not stop",
              "A serious injury, burn or fall",
              "Loss of consciousness, fits, or sudden confusion",
            ]}
          />
          <p>This list is not complete. If you are unsure, treat it as an emergency.</p>
        </Split>
        <Split label="On arrival" title="What to expect.">
          <p>
            A nurse assesses every patient on arrival. People are then seen in order of clinical
            urgency rather than arrival time, so the most seriously unwell are treated first.
          </p>
          <p>
            If you can, bring a list of current medicines, any recent reports and a form of
            identification. Do not delay coming in order to find them.
          </p>
        </Split>
        <Split label="Finding us" title="Address and directions.">
          <address className="text-foreground not-italic">{s.address}</address>
          <Link to="/contact" className={textLink}>
            <span className="link-line">Map and directions</span>
            <Arrow />
          </Link>
        </Split>
      </div>
    </>
  );
}
