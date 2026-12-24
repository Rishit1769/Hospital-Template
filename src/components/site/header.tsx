import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { telHref } from "@/lib/format";
import type { SiteData } from "@/lib/content.types";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Arrow, cta, textLink } from "./cta";
import { Logo } from "./logo";

const navLink =
  "link-line py-2 text-sm font-medium whitespace-nowrap opacity-90 transition-opacity hover:opacity-100 data-[status=active]:opacity-100 data-[status=active]:[background-size:100%_1px]";

export function SiteHeader({ site }: { site: SiteData }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSpecialities, setMobileSpecialities] = useState(false);
  const { settings, departments } = site;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  const solid = pathname !== "/" || scrolled || megaOpen;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,color,box-shadow] duration-500",
        solid
          ? "bg-surface text-navy shadow-[0_1px_0_0_var(--border)]"
          : "bg-transparent text-navy-foreground",
      )}
      onMouseLeave={() => setMegaOpen(false)}
      onKeyDown={(e) => {
        if (e.key === "Escape") setMegaOpen(false);
      }}
    >
      <div
        className={cn(
          "container-x flex items-center justify-between gap-6 transition-[height] duration-500",
          scrolled ? "h-16" : "h-20 lg:h-24",
        )}
      >
        <Link to="/" aria-label={`${settings.hospital_name} home`} className="shrink-0">
          <Logo shortName={settings.short_name} fullName={settings.hospital_name} />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-6 xl:flex">
          <Link to="/" className={navLink} activeOptions={{ exact: true }}>
            Home
          </Link>
          <Link to="/about" className={navLink}>
            About Us
          </Link>
          <button
            type="button"
            className={cn(navLink, "inline-flex items-center gap-1.5", megaOpen && "opacity-100")}
            aria-expanded={megaOpen}
            aria-controls="speciality-menu"
            // A mouse click follows a hover that already opened the menu; only keyboard use toggles.
            onClick={(e) => setMegaOpen((o) => (e.detail === 0 ? !o : true))}
            onMouseEnter={() => setMegaOpen(true)}
          >
            Specialities
            <ChevronDown
              aria-hidden="true"
              className={cn("size-3.5 transition-transform duration-300", megaOpen && "rotate-180")}
            />
          </button>
          <Link to="/doctors" className={navLink}>
            Our Doctors
          </Link>
          <Link to="/facilities" className={navLink}>
            Facilities
          </Link>
          <Link to="/patient-services" className={navLink}>
            Patient Services
          </Link>
          <Link to="/contact" className={navLink}>
            Contact
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-4 lg:gap-5">
          <a
            href={telHref(settings.phone_emergency)}
            className="hidden flex-col items-end leading-tight sm:flex"
          >
            <span className="text-[0.625rem] font-medium tracking-[0.16em] uppercase opacity-75">
              Emergency
            </span>
            <span className="text-sm font-semibold whitespace-nowrap tabular-nums">{settings.phone_emergency}</span>
          </a>
          <Link
            to="/appointments"
            className={cn(cta({ variant: solid ? "teal" : "light", size: "sm" }), "hidden md:inline-flex")}
          >
            Book Appointment
          </Link>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                className="-mr-2 inline-flex size-11 items-center justify-center xl:hidden"
                aria-label="Open menu"
              >
                <Menu aria-hidden="true" className="size-6" />
              </button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="flex w-full flex-col gap-0 overflow-y-auto border-0 bg-navy p-0 text-navy-foreground sm:max-w-md"
            >
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <SheetDescription className="sr-only">Site navigation</SheetDescription>
              <div className="px-6 pt-6">
                <Logo shortName={settings.short_name} fullName={settings.hospital_name} />
              </div>
              <nav aria-label="Mobile" className="flex flex-col px-6 pt-10 pb-8">
                {(
                  [
                    ["/", "Home"],
                    ["/about", "About Us"],
                  ] as const
                ).map(([to, label]) => (
                  <Link
                    key={to}
                    to={to}
                    className="border-b border-navy-foreground/15 py-4 font-display text-2xl tracking-[-0.02em]"
                  >
                    {label}
                  </Link>
                ))}
                <button
                  type="button"
                  aria-expanded={mobileSpecialities}
                  aria-controls="mobile-specialities"
                  onClick={() => setMobileSpecialities((o) => !o)}
                  className="flex items-center justify-between border-b border-navy-foreground/15 py-4 text-left font-display text-2xl tracking-[-0.02em]"
                >
                  Specialities
                  <ChevronDown
                    aria-hidden="true"
                    className={cn("size-5 transition-transform", mobileSpecialities && "rotate-180")}
                  />
                </button>
                <div id="mobile-specialities" hidden={!mobileSpecialities} className="border-b border-navy-foreground/15 py-3">
                  <ul className="grid gap-1">
                    {departments.map((d) => (
                      <li key={d.id}>
                        <Link
                          to="/specialities/$slug"
                          params={{ slug: d.slug }}
                          className="block py-2 text-base opacity-85"
                        >
                          {d.name}
                        </Link>
                      </li>
                    ))}
                    <li>
                      <Link to="/specialities" className="block py-2 text-base font-medium">
                        View all specialities
                      </Link>
                    </li>
                  </ul>
                </div>
                {(
                  [
                    ["/doctors", "Our Doctors"],
                    ["/facilities", "Facilities"],
                    ["/patient-services", "Patient Services"],
                    ["/contact", "Contact"],
                  ] as const
                ).map(([to, label]) => (
                  <Link
                    key={to}
                    to={to}
                    className="border-b border-navy-foreground/15 py-4 font-display text-2xl tracking-[-0.02em]"
                  >
                    {label}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto grid gap-3 px-6 pb-8">
                <a href={telHref(settings.phone_emergency)} className={cta({ variant: "ghostLight" })}>
                  Emergency · {settings.phone_emergency}
                </a>
                <Link to="/appointments" className={cta({ variant: "teal" })}>
                  Book Appointment
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div
        id="speciality-menu"
        hidden={!megaOpen}
        className="absolute inset-x-0 top-full border-t border-b border-border bg-surface text-navy"
      >
        <div className="container-x grid-12 fade-up py-12">
          <div className="col-span-4 flex flex-col justify-between gap-10">
            <div>
              <p className="eyebrow text-muted-foreground">Specialities</p>
              <p className="display-md mt-4 max-w-xs">
                Specialist care across {departments.length} departments.
              </p>
            </div>
            <Link to="/specialities" className={textLink}>
              <span className="link-line">View all specialities</span>
              <Arrow />
            </Link>
          </div>
          <ul className="col-span-8 grid grid-cols-2 gap-x-12">
            {departments.map((d) => (
              <li key={d.id} className="border-b border-border">
                <Link
                  to="/specialities/$slug"
                  params={{ slug: d.slug }}
                  className="group flex items-baseline justify-between gap-6 py-4"
                >
                  <span className="font-display text-lg tracking-[-0.01em] transition-colors group-hover:text-teal-deep">
                    {d.name}
                  </span>
                  <span className="truncate text-sm text-muted-foreground">{d.tagline}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </header>
  );
}
