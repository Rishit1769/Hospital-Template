import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Counter, MaskLines, Reveal, RevealImage } from "@/components/motion";
import { AppointmentForm } from "@/components/site/appointment-form";
import { Arrow, cta, DemoTag, textLink } from "@/components/site/cta";
import {
  ALL_SPECIALITIES,
  DoctorFilters,
  DoctorGrid,
  filterDoctors,
} from "@/components/site/doctors";
import type {
  Announcement,
  ArticleCard,
  DepartmentCard,
  DepartmentLink,
  DoctorCard,
  SiteSettings,
  Stat,
  Testimonial,
} from "@/lib/content.types";
import { FACILITIES } from "@/lib/facilities";
import { formatDate, telHref, whatsappHref } from "@/lib/format";
import { useScrollMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const two = (n: number) => String(n).padStart(2, "0");

/* B — Patient quick access */
export function QuickAccess() {
  const items = [
    { to: "/doctors", title: "Find a Doctor", note: "Search by name or speciality" },
    { to: "/appointments", title: "Book an Appointment", note: "Request a consultation" },
    { to: "/emergency", title: "Emergency Services", note: "What to do in an emergency" },
    { to: "/health-checkups", title: "Health Checkups", note: "Preventive health packages" },
    { to: "/patient-services", title: "Patient Information", note: "Admissions, visiting and billing" },
  ] as const;
  return (
    <section id="quick-access" aria-label="Patient quick access" className="scroll-mt-16 border-b border-border bg-surface">
      <ul className="container-x grid sm:grid-cols-2 lg:grid-cols-5">
        {items.map((item, i) => (
          <li
            key={item.to}
            className={cn("border-border max-lg:border-b max-lg:last:border-b-0", i > 0 && "lg:border-l")}
          >
            <Link
              to={item.to}
              className="group flex h-full items-center justify-between gap-4 py-6 lg:flex-col lg:items-start lg:px-6 lg:py-8 lg:first:pl-0"
            >
              <span>
                <span className="block font-display text-lg tracking-[-0.01em] text-navy transition-colors group-hover:text-teal-deep">
                  {item.title}
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">{item.note}</span>
              </span>
              <Arrow className="text-teal-deep" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* C — About the hospital */
export function AboutIntro({ settings }: { settings: SiteSettings }) {
  return (
    <section className="py-24 lg:py-40">
      <div className="container-x grid-12 gap-y-16">
        <div className="col-span-12 lg:col-span-5 lg:pt-16">
          <p className="eyebrow text-teal-deep">About the hospital</p>
          <MaskLines lines={["Healthcare built", "around you."]} className="display-lg mt-6 text-navy" />
          <Reveal stagger className="mt-10 grid max-w-lg gap-5 leading-relaxed text-muted-foreground">
            <p className="lede text-foreground">
              {settings.hospital_name} brings specialist doctors, diagnostics and nursing care
              together in one place, so patients and families spend less time finding their way and
              more time being looked after.
            </p>
            <p>
              Every decision, from how a consultation is run to how a ward is laid out, starts from
              the same question: what would make this easier for the person receiving care?
            </p>
            <dl className="mt-4 grid gap-5 border-t border-border pt-8">
              {[
                ["Medical expertise", "Specialists who work as one team across departments."],
                ["Patient safety", "Careful routines for every procedure, checked and checked again."],
                ["Compassionate care", "Time to listen, and plain answers to your questions."],
              ].map(([term, detail]) => (
                <div key={term} className="grid gap-1 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
                  <dt className="font-medium text-navy">{term}</dt>
                  <dd>{detail}</dd>
                </div>
              ))}
            </dl>
            <Link to="/about" className={cn(textLink, "mt-4 justify-self-start")}>
              <span className="link-line">More about the hospital</span>
              <Arrow />
            </Link>
          </Reveal>
        </div>
        <div className="relative col-span-12 lg:col-span-6 lg:col-start-7">
          <RevealImage
            src={settings.about_image_url}
            alt={`The ${settings.hospital_name} building`}
            parallax
            className="aspect-[4/5]"
          />
          <RevealImage
            src="/media/lobby.jpg"
            alt="The hospital reception"
            className="absolute -bottom-10 -left-6 hidden aspect-[4/3] w-[46%] outline-[10px] outline-background outline-solid md:block lg:-left-24"
          />
        </div>
      </div>
    </section>
  );
}

/* D — Medical specialities */
export function Specialities({ departments }: { departments: DepartmentCard[] }) {
  const [active, setActive] = useState(0);
  const stripRef = useRef<HTMLDivElement>(null);
  useScrollMotion(stripRef, ({ gsap }, el) => {
    gsap.fromTo(
      el.firstElementChild,
      { xPercent: 0 },
      {
        xPercent: -28,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 },
      },
    );
  });

  return (
    <section className="overflow-hidden bg-surface pt-20 pb-24 lg:pt-28 lg:pb-36">
      <div ref={stripRef} aria-hidden="true" className="select-none overflow-hidden">
        <p className="font-display text-[clamp(4rem,13vw,13rem)] leading-none font-medium tracking-[-0.05em] whitespace-nowrap text-secondary">
          {departments.map((d) => d.name).join(" · ")}
        </p>
      </div>

      <div className="container-x mt-10 lg:mt-16">
        <div className="grid-12 items-end gap-y-6">
          <div className="col-span-12 lg:col-span-7">
            <p className="eyebrow text-teal-deep">Medical specialities</p>
            <MaskLines lines={["Specialist care,", "under one roof."]} className="display-lg mt-6 text-navy" />
          </div>
          <div className="col-span-12 lg:col-span-4 lg:col-start-9">
            <p className="leading-relaxed text-muted-foreground">
              Each department has its own team, and they work together, so your care does not stop
              at the door of one clinic.
            </p>
            <Link to="/specialities" className={cn(textLink, "mt-5")}>
              <span className="link-line">All specialities</span>
              <Arrow />
            </Link>
          </div>
        </div>

        {/* Desktop: an index of departments beside one large photograph */}
        <div className="grid-12 mt-16 hidden items-start lg:grid">
          <ol className="col-span-7 border-t border-border">
            {departments.map((d, i) => (
              <li key={d.id} className="border-b border-border">
                <Link
                  to="/specialities/$slug"
                  params={{ slug: d.slug }}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className="group grid grid-cols-[3rem_minmax(0,1fr)_auto] items-baseline gap-4 py-5"
                >
                  <span className="text-xs tabular-nums text-muted-foreground">{two(i + 1)}</span>
                  <span>
                    <span
                      className={cn(
                        "display-md block transition-[color,transform] duration-500",
                        active === i ? "translate-x-2 text-teal-deep" : "text-navy",
                      )}
                    >
                      {d.name}
                    </span>
                    <span
                      className={cn(
                        "block overflow-hidden text-sm text-muted-foreground transition-[max-height,opacity,margin] duration-500",
                        active === i ? "mt-2 max-h-12 translate-x-2 opacity-100" : "max-h-0 opacity-0",
                      )}
                    >
                      {d.tagline}
                    </span>
                  </span>
                  <Arrow className={cn("text-teal-deep", active === i ? "opacity-100" : "opacity-0")} />
                </Link>
              </li>
            ))}
          </ol>
          <div className="sticky top-28 col-span-4 col-start-9 aspect-[4/5] overflow-hidden bg-secondary">
            {departments.map((d, i) => (
              <img
                key={d.id}
                src={d.image_url}
                alt=""
                loading="lazy"
                decoding="async"
                width={1536}
                height={1024}
                className={cn(
                  "absolute inset-0 size-full object-cover transition-[opacity,transform] duration-[900ms] ease-out",
                  active === i ? "scale-100 opacity-100" : "scale-[1.06] opacity-0",
                )}
              />
            ))}
          </div>
        </div>

        {/* Phones and tablets: a swipeable row of photographs */}
        <ul className="no-scrollbar -mx-5 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 lg:hidden">
          {departments.map((d, i) => (
            <li key={d.id} className="w-[76%] shrink-0 snap-start sm:w-[44%]">
              <Link to="/specialities/$slug" params={{ slug: d.slug }} className="block">
                <img
                  src={d.image_url}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  width={1536}
                  height={1024}
                  className="aspect-[4/5] w-full bg-secondary object-cover"
                />
                <span className="mt-4 block text-xs tabular-nums text-muted-foreground">{two(i + 1)}</span>
                <span className="mt-1 block font-display text-xl tracking-[-0.02em] text-navy">{d.name}</span>
                <span className="mt-1 block text-sm text-muted-foreground">{d.tagline}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* E — Medical excellence in numbers */
export function Numbers({ stats }: { stats: Stat[] }) {
  if (stats.length === 0) return null;
  const pending = stats.some((s) => !s.is_verified);
  return (
    <section className="bg-navy py-24 text-navy-foreground lg:py-36">
      <div className="container-x">
        <div className="grid-12 gap-y-6">
          <p className="eyebrow col-span-12 text-navy-foreground/60 lg:col-span-3">In numbers</p>
          <MaskLines
            lines={["Medical excellence,", "measured honestly."]}
            wrapClassName="col-span-12 lg:col-span-9"
            className="display-lg"
          />
        </div>
        <Reveal stagger className="mt-16 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:mt-24 lg:grid-cols-5">
          {stats.map((s) => (
            <div key={s.id} className="border-t border-navy-foreground/25 pt-6">
              <p className="font-display text-[clamp(3rem,5vw,5rem)] leading-none font-medium tracking-[-0.04em] tabular-nums">
                {s.is_verified ? (
                  <>
                    <Counter value={s.value} />
                    {s.suffix}
                  </>
                ) : (
                  <span aria-hidden="true" className="text-navy-foreground/35">—</span>
                )}
              </p>
              <p className="mt-5 text-[0.9375rem] text-navy-foreground/85">{s.label}</p>
              {!s.is_verified ? (
                <p className="mt-2 text-xs text-navy-foreground/55">Figure to be confirmed</p>
              ) : null}
            </div>
          ))}
        </Reveal>
        {pending ? (
          <p className="mt-14 max-w-xl text-sm leading-relaxed text-navy-foreground/60">
            We publish a figure only once the hospital has verified it. Figures still awaiting
            confirmation are left blank rather than estimated.
          </p>
        ) : null}
      </div>
    </section>
  );
}

/* F — Meet our specialists */
export function Specialists({
  doctors,
  departments,
}: {
  doctors: DoctorCard[];
  departments: DepartmentLink[];
}) {
  const [q, setQ] = useState("");
  const [speciality, setSpeciality] = useState(ALL_SPECIALITIES);
  const shown = filterDoctors(doctors, q, speciality).slice(0, 4);
  return (
    <section className="py-24 lg:py-36">
      <div className="container-x">
        <div className="grid-12 items-end gap-y-8">
          <div className="col-span-12 lg:col-span-6">
            <p className="eyebrow text-teal-deep">Meet our specialists</p>
            <MaskLines lines={["The people who", "will look after you."]} className="display-lg mt-6 text-navy" />
          </div>
          <div className="col-span-12 lg:col-span-5 lg:col-start-8">
            <DoctorFilters
              q={q}
              speciality={speciality}
              departments={departments}
              onQ={setQ}
              onSpeciality={setSpeciality}
            />
          </div>
        </div>
        <div className="mt-14 lg:mt-20">
          <DoctorGrid doctors={shown} />
        </div>
        <div className="mt-14 flex justify-center">
          <Link to="/doctors" className={cta({ variant: "outline" })}>
            View all doctors
            <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* G — Technology and infrastructure: the signature scroll-driven section */
export function Infrastructure() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const count = FACILITIES.length;

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      if (travel <= 0) return;
      const progress = Math.min(1, Math.max(0, -rect.top / travel));
      setActive(Math.min(count - 1, Math.floor(progress * count)));
    };
    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, [count]);

  return (
    <section aria-labelledby="infrastructure-title" className="bg-navy text-navy-foreground">
      {/* Large screens: photographs change as the visitor scrolls, text alongside */}
      <div
        ref={trackRef}
        className="relative hidden lg:block motion-reduce:lg:hidden"
        style={{ height: `${count * 80 + 20}vh` }}
      >
        <div className="sticky top-0 h-screen overflow-hidden">
          <div className="grid-12 container-x h-full items-center">
            <div className="relative col-span-7 h-[72vh] overflow-hidden">
              {FACILITIES.map((f, i) => (
                <img
                  key={f.id}
                  src={f.image}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  width={1536}
                  height={1024}
                  className={cn(
                    "absolute inset-0 size-full object-cover transition-[opacity,transform,clip-path] duration-[1100ms] ease-[cubic-bezier(0.2,0.7,0.1,1)]",
                    i === active
                      ? "scale-100 opacity-100 [clip-path:inset(0%)]"
                      : i < active
                        ? "scale-[1.04] opacity-0 [clip-path:inset(0%_0%_100%_0%)]"
                        : "scale-[1.08] opacity-0 [clip-path:inset(100%_0%_0%_0%)]",
                  )}
                />
              ))}
            </div>
            <div className="col-span-4 col-start-9 flex h-[72vh] flex-col justify-between">
              <div>
                <p className="eyebrow text-navy-foreground/60">Technology and infrastructure</p>
                <h2 id="infrastructure-title" className="sr-only">
                  Technology and infrastructure
                </h2>
              </div>
              <div className="relative min-h-[18rem]">
                {FACILITIES.map((f, i) => (
                  <div
                    key={f.id}
                    aria-hidden={i !== active}
                    className={cn(
                      "absolute inset-0 transition-[opacity,transform] ease-out",
                      i === active
                        ? "translate-y-0 opacity-100 delay-300 duration-700"
                        : "pointer-events-none translate-y-6 opacity-0 duration-200",
                    )}
                  >
                    <p className="text-sm tabular-nums text-navy-foreground/60">
                      {two(i + 1)} / {two(count)} · {f.label}
                    </p>
                    <p className="display-md mt-5">{f.title}</p>
                    <p className="mt-5 max-w-sm leading-relaxed text-navy-foreground/75">{f.body}</p>
                  </div>
                ))}
              </div>
              <div>
                <ol className="flex gap-2" aria-hidden="true">
                  {FACILITIES.map((f, i) => (
                    <li
                      key={f.id}
                      className={cn(
                        "h-px flex-1 transition-colors duration-500",
                        i <= active ? "bg-navy-foreground" : "bg-navy-foreground/25",
                      )}
                    />
                  ))}
                </ol>
                <Link to="/facilities" className="group mt-6 inline-flex items-center gap-2 text-sm font-medium">
                  <span className="link-line">Explore our facilities</span>
                  <Arrow />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Phones, tablets and reduced motion: the same story as a simple sequence */}
      <div className="container-x py-20 lg:hidden motion-reduce:lg:block">
        <p className="eyebrow text-navy-foreground/60">Technology and infrastructure</p>
        <p className="display-lg mt-6">Built for careful medicine.</p>
        <ol className="mt-12 grid gap-14 md:grid-cols-2">
          {FACILITIES.map((f, i) => (
            <li key={f.id}>
              <RevealImage src={f.image} alt="" className="aspect-[3/2]" />
              <p className="mt-5 text-sm tabular-nums text-navy-foreground/60">
                {two(i + 1)} · {f.label}
              </p>
              <p className="mt-2 font-display text-2xl tracking-[-0.02em]">{f.title}</p>
              <p className="mt-3 leading-relaxed text-navy-foreground/75">{f.body}</p>
            </li>
          ))}
        </ol>
        <Link to="/facilities" className={cn(cta({ variant: "ghostLight" }), "mt-12")}>
          Explore our facilities
          <Arrow />
        </Link>
      </div>
    </section>
  );
}

/* H — The patient journey */
export function Journey() {
  const ref = useRef<HTMLDivElement>(null);
  useScrollMotion(ref, ({ gsap }, el) => {
    const desktop = window.matchMedia("(min-width: 1024px)").matches;
    gsap.fromTo(
      el.querySelector("[data-line]"),
      desktop ? { scaleX: 0 } : { scaleY: 0 },
      {
        ...(desktop ? { scaleX: 1 } : { scaleY: 1 }),
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top 80%",
          end: desktop ? "top 30%" : "bottom 65%",
          scrub: 0.6,
        },
      },
    );
    const steps = gsap.utils.toArray<HTMLElement>("[data-step]", el);
    steps.forEach((step, i) => {
      const trigger = desktop
        ? { trigger: el, start: "top 78%", once: true }
        : { trigger: step, start: "top 85%", once: true };
      const delay = desktop ? i * 0.18 : 0;
      gsap.from(step.querySelector("[data-dot]"), {
        scale: 0,
        duration: 0.6,
        ease: "back.out(2)",
        delay,
        scrollTrigger: trigger,
      });
      gsap.from(step.querySelectorAll("[data-step-text]"), {
        y: 32,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.08,
        delay: delay + 0.1,
        scrollTrigger: trigger,
      });
    });
  });
  const steps = [
    ["Find your specialist.", "Search by name or speciality, or ask our team to guide you to the right doctor."],
    ["Schedule your consultation.", "Send an appointment request and our team will call to confirm a time."],
    ["Receive personalised medical care.", "Your doctor explains the findings and agrees a plan with you."],
    ["Continue your recovery and follow-up.", "Reviews, rehabilitation and advice continue after you go home."],
  ] as const;
  return (
    <section className="bg-surface py-24 lg:py-36">
      <div className="container-x">
        <div className="grid-12 gap-y-6">
          <p className="eyebrow col-span-12 text-teal-deep lg:col-span-3">The patient journey</p>
          <MaskLines
            lines={["Four steps,", "one team beside you."]}
            wrapClassName="col-span-12 lg:col-span-9"
            className="display-lg text-navy"
          />
        </div>
        <div ref={ref} className="relative mt-16 lg:mt-24">
          <div aria-hidden="true" className="absolute top-0 bottom-0 left-0 w-px bg-border lg:right-0 lg:bottom-auto lg:h-px lg:w-auto">
            <div data-line className="size-full origin-top-left bg-teal" />
          </div>
          <ol className="grid gap-12 pl-8 lg:grid-cols-4 lg:gap-8 lg:pt-10 lg:pl-0">
            {steps.map(([title, body], i) => (
              <li key={title} data-step className="relative">
                <span
                  aria-hidden="true"
                  data-dot
                  className="absolute top-2 -left-8 size-2 -translate-x-1/2 bg-teal lg:-top-10 lg:left-0 lg:translate-x-0 lg:-translate-y-1/2"
                />
                <p data-step-text className="font-display text-5xl leading-none font-medium tracking-[-0.04em] text-navy/25 tabular-nums lg:text-6xl">
                  {two(i + 1)}
                </p>
                <h3 data-step-text className="mt-5 max-w-[16ch] font-display text-2xl tracking-[-0.02em] text-navy">
                  {title}
                </h3>
                <p data-step-text className="mt-4 max-w-xs leading-relaxed text-muted-foreground">
                  {body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* I — Patient experiences */
export function Experiences({ testimonials }: { testimonials: Testimonial[] }) {
  const [index, setIndex] = useState(0);
  if (testimonials.length === 0) return null;
  const current = testimonials[index % testimonials.length];
  if (!current) return null;
  const many = testimonials.length > 1;
  return (
    <section className="py-24 lg:py-40" aria-label="Patient experiences">
      <div className="container-x grid-12 gap-y-10">
        <div className="col-span-12 lg:col-span-3">
          <p className="eyebrow text-teal-deep">Patient experiences</p>
          {current.is_demo ? <DemoTag className="mt-5 text-muted-foreground">Demonstration placeholder</DemoTag> : null}
        </div>
        <figure className="col-span-12 lg:col-span-9" aria-live="polite">
          <blockquote key={current.id} className="fade-up">
            <p className="font-display text-[clamp(1.75rem,3.6vw,3.5rem)] leading-[1.15] font-medium tracking-[-0.03em] text-navy">
              “{current.quote}”
            </p>
          </blockquote>
          <figcaption className="mt-10 flex flex-wrap items-center justify-between gap-6 border-t border-border pt-6">
            <span>
              <span className="block font-medium text-navy">{current.attribution}</span>
              {current.context ? (
                <span className="mt-1 block text-sm text-muted-foreground">{current.context}</span>
              ) : null}
            </span>
            {many ? (
              <span className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous patient experience"
                  onClick={() => setIndex((i) => (i - 1 + testimonials.length) % testimonials.length)}
                  className="inline-flex size-11 items-center justify-center border border-navy/25 text-navy transition-colors hover:bg-navy hover:text-navy-foreground"
                >
                  <ArrowLeft aria-hidden="true" className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next patient experience"
                  onClick={() => setIndex((i) => (i + 1) % testimonials.length)}
                  className="inline-flex size-11 items-center justify-center border border-navy/25 text-navy transition-colors hover:bg-navy hover:text-navy-foreground"
                >
                  <ArrowRight aria-hidden="true" className="size-4" />
                </button>
              </span>
            ) : null}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

/* J — Health and wellness */
export function Wellness({
  articles,
  announcement,
}: {
  articles: ArticleCard[];
  announcement: Announcement | null;
}) {
  const [lead, ...rest] = articles;
  return (
    <section className="bg-surface py-24 lg:py-36">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow text-teal-deep">Health and wellness</p>
            <MaskLines lines={["Reading for", "better health."]} className="display-lg mt-6 text-navy" />
          </div>
          <Link to="/articles" className={textLink}>
            <span className="link-line">All articles</span>
            <Arrow />
          </Link>
        </div>

        <div className="grid-12 mt-16 gap-y-14">
          {lead ? (
            <article className="col-span-12 lg:col-span-7">
              <Link to="/articles/$slug" params={{ slug: lead.slug }} className="group/a block">
                <div className="overflow-hidden">
                  <RevealImage
                    src={lead.image_url}
                    alt=""
                    className="aspect-[3/2] transition-transform duration-[1200ms] ease-out group-hover/a:scale-[1.03]"
                  />
                </div>
                <p className="eyebrow mt-7 text-teal-deep">{lead.category}</p>
                <h3 className="display-md mt-3 max-w-[22ch] text-navy">{lead.title}</h3>
                <p className="mt-4 max-w-xl leading-relaxed text-muted-foreground">{lead.excerpt}</p>
                <p className="mt-5 text-sm text-muted-foreground">
                  {lead.author_name} · {formatDate(lead.published_at)}
                </p>
              </Link>
            </article>
          ) : (
            <p className="col-span-12 text-muted-foreground lg:col-span-7">
              Articles from our doctors will appear here soon.
            </p>
          )}

          <div className="col-span-12 lg:col-span-4 lg:col-start-9">
            <ul className="border-t border-border">
              {rest.map((a) => (
                <li key={a.id} className="border-b border-border">
                  <Link to="/articles/$slug" params={{ slug: a.slug }} className="group block py-6">
                    <p className="eyebrow text-muted-foreground">{a.category}</p>
                    <h3 className="mt-2 font-display text-xl tracking-[-0.02em] text-navy transition-colors group-hover:text-teal-deep">
                      {a.title}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground">{formatDate(a.published_at)}</p>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-10 grid gap-8">
              <div>
                <p className="eyebrow text-muted-foreground">Health checkup packages</p>
                <p className="mt-3 leading-relaxed text-foreground">
                  Preventive checkups for adults, women, seniors and the heart.
                </p>
                <Link to="/health-checkups" className={cn(textLink, "mt-3")}>
                  <span className="link-line">View packages</span>
                  <Arrow />
                </Link>
              </div>
              {announcement ? (
                <div className="border-l-2 border-teal pl-5">
                  <p className="eyebrow text-muted-foreground">Hospital announcement</p>
                  <p className="mt-3 font-medium text-navy">{announcement.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{announcement.body}</p>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* K — Appointment booking */
export function AppointmentSection({
  settings,
  departments,
  doctors,
}: {
  settings: SiteSettings;
  departments: DepartmentLink[];
  doctors: DoctorCard[];
}) {
  return (
    <section id="appointment" className="scroll-mt-20 py-24 lg:py-36">
      <div className="container-x grid-12 gap-y-14">
        <div className="col-span-12 lg:col-span-5">
          <p className="eyebrow text-teal-deep">Appointment request</p>
          <MaskLines lines={["Request an", "appointment."]} className="display-lg mt-6 text-navy" />
          <Reveal className="mt-8 grid max-w-md gap-5 leading-relaxed text-muted-foreground">
            <p>
              Tell us who you would like to see and when. Our appointments team will call you to
              confirm a time. Your appointment is confirmed only once you have heard from us.
            </p>
            <p>
              Prefer to speak to someone? Call{" "}
              <a href={telHref(settings.phone_appointments)} className="font-medium text-navy underline">
                {settings.phone_appointments}
              </a>
              .
            </p>
            <p className="border-l-2 border-emergency pl-4 text-foreground">
              This form is not for emergencies. If you need urgent help, call{" "}
              <a href={telHref(settings.phone_emergency)} className="font-semibold text-emergency underline">
                {settings.phone_emergency}
              </a>
              .
            </p>
          </Reveal>
        </div>
        <div className="col-span-12 bg-surface p-6 sm:p-10 lg:col-span-6 lg:col-start-7 lg:p-12">
          <AppointmentForm
            departments={departments}
            doctors={doctors}
            appointmentsPhone={settings.phone_appointments}
            emergencyPhone={settings.phone_emergency}
          />
        </div>
      </div>
    </section>
  );
}

/* L — Location and contact */
export function ContactDetails({ settings }: { settings: SiteSettings }) {
  const row = "grid gap-1 border-b border-border py-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6";
  const term = "eyebrow pt-1 text-muted-foreground";
  return (
    <dl className="border-t border-border">
      <div className={row}>
        <dt className={term}>Address</dt>
        <dd>
          <address className="not-italic">{settings.address}</address>
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(settings.map_query)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(textLink, "mt-2")}
          >
            <span className="link-line">Get directions</span>
            <Arrow />
          </a>
        </dd>
      </div>
      <div className={row}>
        <dt className={term}>Emergency</dt>
        <dd>
          <a href={telHref(settings.phone_emergency)} className="font-semibold text-emergency tabular-nums">
            {settings.phone_emergency}
          </a>
        </dd>
      </div>
      <div className={row}>
        <dt className={term}>General enquiries</dt>
        <dd>
          <a href={telHref(settings.phone_general)} className="link-line tabular-nums">
            {settings.phone_general}
          </a>
        </dd>
      </div>
      <div className={row}>
        <dt className={term}>Appointments</dt>
        <dd>
          <a href={telHref(settings.phone_appointments)} className="link-line tabular-nums">
            {settings.phone_appointments}
          </a>
        </dd>
      </div>
      <div className={row}>
        <dt className={term}>OPD timings</dt>
        <dd className="whitespace-pre-line">{settings.opd_timings}</dd>
      </div>
      <div className={row}>
        <dt className={term}>Email</dt>
        <dd>
          <a href={`mailto:${settings.email_general}`} className="link-line">
            {settings.email_general}
          </a>
        </dd>
      </div>
      {settings.whatsapp_number ? (
        <div className={row}>
          <dt className={term}>WhatsApp</dt>
          <dd>
            <a
              href={whatsappHref(settings.whatsapp_number)}
              target="_blank"
              rel="noopener noreferrer"
              className={textLink}
            >
              <span className="link-line">Send a WhatsApp enquiry</span>
              <Arrow />
            </a>
          </dd>
        </div>
      ) : null}
    </dl>
  );
}

export function HospitalMap({ settings, className }: { settings: SiteSettings; className?: string }) {
  return (
    <iframe
      title={`Map showing ${settings.hospital_name}`}
      src={`https://www.google.com/maps?q=${encodeURIComponent(settings.map_query)}&output=embed`}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      className={cn("w-full border-0 bg-secondary grayscale-[35%]", className)}
    />
  );
}

export function LocationSection({ settings }: { settings: SiteSettings }) {
  return (
    <section className="bg-surface py-24 lg:py-36">
      <div className="container-x grid-12 gap-y-12">
        <div className="col-span-12 lg:col-span-5">
          <p className="eyebrow text-teal-deep">Location and contact</p>
          <MaskLines lines={["Find us in", `${settings.city.split(",")[0] ?? settings.city}.`]} className="display-lg mt-6 text-navy" />
          <div className="mt-10">
            <ContactDetails settings={settings} />
          </div>
          {settings.show_demo_notice ? (
            <DemoTag className="mt-6 text-muted-foreground">Contact details to be verified</DemoTag>
          ) : null}
        </div>
        <div className="col-span-12 lg:col-span-6 lg:col-start-7">
          <HospitalMap settings={settings} className="h-[26rem] lg:h-full lg:min-h-[36rem]" />
        </div>
      </div>
    </section>
  );
}
