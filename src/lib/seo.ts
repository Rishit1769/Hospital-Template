export const SITE_NAME = "Aravali Multispeciality Hospital";

export function seo(input: { title: string; description: string; type?: string; bare?: boolean }) {
  const title = input.bare ? input.title : `${input.title} | ${SITE_NAME}`;
  return [
    { title },
    { name: "description", content: input.description },
    { property: "og:title", content: title },
    { property: "og:description", content: input.description },
    { property: "og:type", content: input.type ?? "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}
