import { Link } from "@tanstack/react-router";
import { telHref } from "@/lib/format";
import type { SiteData } from "@/lib/content.types";
import { Logo } from "./logo";

const heading = "eyebrow text-navy-foreground/60";
const item = "link-line text-[0.9375rem] text-navy-foreground/85 hover:text-navy-foreground";

export function SiteFooter({ site }: { site: SiteData }) {
  const { settings, departments } = site;
  const socials = [
    ["Facebook", settings.social_facebook],
    ["Instagram", settings.social_instagram],
    ["LinkedIn", settings.social_linkedin],
    ["YouTube", settings.social_youtube],
  ].filter((s): s is [string, string] => Boolean(s[1]));

  return (
    <footer className="bg-navy pb-24 text-navy-foreground md:pb-0">
      <div className="container-x">
        <div className="grid-12 gap-y-10 border-b border-navy-foreground/15 py-16 lg:py-24">
          <div className="col-span-12 lg:col-span-7">
            <p className="display-lg max-w-2xl">Care that puts humanity first.</p>
          </div>
          <div className="col-span-12 flex flex-col justify-end lg:col-span-4 lg:col-start-9">
            <p className={heading}>Emergency</p>
            <a
              href={telHref(settings.phone_emergency)}
              className="mt-3 font-display text-3xl tracking-[-0.02em] tabular-nums lg:text-4xl"
            >
              {settings.phone_emergency}
            </a>
            <p className="mt-3 max-w-sm text-sm text-navy-foreground/70">
              If someone's life may be at risk, call your local emergency number or come straight
              to the emergency entrance.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-12 py-16 lg:grid-cols-12">
          <div className="col-span-2 lg:col-span-3">
            <Logo shortName={settings.short_name} fullName={settings.hospital_name} />
            <address className="mt-6 max-w-xs text-[0.9375rem] leading-relaxed text-navy-foreground/75 not-italic">
              {settings.address}
            </address>
          </div>
          <nav aria-label="Specialities" className="lg:col-span-3 lg:col-start-4">
            <p className={heading}>Specialities</p>
            <ul className="mt-5 grid gap-2.5">
              {departments.map((d) => (
                <li key={d.id}>
                  <Link to="/specialities/$slug" params={{ slug: d.slug }} className={item}>
                    {d.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Patient resources" className="lg:col-span-2">
            <p className={heading}>Patient resources</p>
            <ul className="mt-5 grid gap-2.5">
              <li><Link to="/patient-services" className={item}>Patient Services</Link></li>
              <li><Link to="/health-checkups" className={item}>Health Checkups</Link></li>
              <li><Link to="/insurance" className={item}>Insurance and TPA</Link></li>
              <li><Link to="/articles" className={item}>Health Articles</Link></li>
              <li><Link to="/emergency" className={item}>Emergency Services</Link></li>
            </ul>
          </nav>
          <nav aria-label="Quick links" className="lg:col-span-2">
            <p className={heading}>Quick links</p>
            <ul className="mt-5 grid gap-2.5">
              <li><Link to="/about" className={item}>About the Hospital</Link></li>
              <li><Link to="/doctors" className={item}>Our Doctors</Link></li>
              <li><Link to="/facilities" className={item}>Facilities</Link></li>
              <li><Link to="/appointments" className={item}>Book an Appointment</Link></li>
              <li><Link to="/careers" className={item}>Careers</Link></li>
              <li><Link to="/contact" className={item}>Contact</Link></li>
            </ul>
          </nav>
          <div className="col-span-2 lg:col-span-2">
            <p className={heading}>Contact</p>
            <ul className="mt-5 grid gap-2.5 text-[0.9375rem] text-navy-foreground/85">
              <li>
                <a href={telHref(settings.phone_general)} className={item}>{settings.phone_general}</a>
              </li>
              <li>
                <a href={`mailto:${settings.email_general}`} className={item}>{settings.email_general}</a>
              </li>
              {socials.map(([label, url]) => (
                <li key={label}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className={item}>{label}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {settings.show_demo_notice ? (
          <p className="border-t border-navy-foreground/15 py-5 text-xs leading-relaxed text-navy-foreground/65">
            This website currently contains demonstration content, including contact details,
            doctor profiles and photography. It must be replaced with verified hospital information
            before launch.
          </p>
        ) : null}

        <div className="flex flex-col gap-4 border-t border-navy-foreground/15 py-6 text-xs text-navy-foreground/65 sm:flex-row sm:items-center sm:justify-between">
          <p>© {settings.hospital_name}. All rights reserved.</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li><Link to="/privacy" className="link-line hover:text-navy-foreground">Privacy Policy</Link></li>
            <li><Link to="/terms" className="link-line hover:text-navy-foreground">Terms and Conditions</Link></li>
            <li><Link to="/auth" className="link-line hover:text-navy-foreground">Staff sign-in</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
