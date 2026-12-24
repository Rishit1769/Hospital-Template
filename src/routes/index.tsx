import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Hero } from "@/components/home/hero";
import {
  AboutIntro,
  AppointmentSection,
  Experiences,
  Infrastructure,
  Journey,
  LocationSection,
  Numbers,
  QuickAccess,
  Specialists,
  Specialities,
  Wellness,
} from "@/components/home/sections";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { homeQuery, siteQuery } from "@/lib/content.queries";
import { seo, SITE_NAME } from "@/lib/seo";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    const [site] = await Promise.all([
      context.queryClient.ensureQueryData(siteQuery),
      context.queryClient.ensureQueryData(homeQuery),
    ]);
    return { settings: site.settings, departments: site.departments.map((d) => d.name) };
  },
  head: ({ loaderData }) => {
    const s = loaderData?.settings;
    return {
      meta: seo({
        title: s?.seo_title || SITE_NAME,
        description:
          s?.seo_description ||
          "A multispeciality hospital bringing specialist doctors, diagnostics and attentive nursing together.",
        bare: true,
      }),
      scripts: s
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Hospital",
                name: s.hospital_name,
                description: s.seo_description,
                telephone: s.phone_general,
                email: s.email_general,
                address: { "@type": "PostalAddress", streetAddress: s.address, addressCountry: "IN" },
                medicalSpecialty: loaderData.departments,
              }),
            },
          ]
        : [],
    };
  },
  component: Index,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Index() {
  const { data: site } = useSuspenseQuery(siteQuery);
  const { data: home } = useSuspenseQuery(homeQuery);
  return (
    <>
      <Hero settings={site.settings} />
      <QuickAccess />
      <AboutIntro settings={site.settings} />
      <Specialities departments={home.departments} />
      <Numbers stats={home.stats} />
      <Specialists doctors={home.doctors} departments={site.departments} />
      <Infrastructure />
      <Journey />
      <Experiences testimonials={home.testimonials} />
      <Wellness articles={home.articles} announcement={site.announcement} />
      <AppointmentSection settings={site.settings} departments={site.departments} doctors={home.doctors} />
      <LocationSection settings={site.settings} />
    </>
  );
}
