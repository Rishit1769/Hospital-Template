import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { MaskLines } from "@/components/motion";
import { AppointmentBand } from "@/components/site/blocks";
import { textLink } from "@/components/site/cta";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { articleQuery, siteQuery } from "@/lib/content.queries";
import { formatDate } from "@/lib/format";
import { seo, SITE_NAME } from "@/lib/seo";

export const Route = createFileRoute("/articles/$slug")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(articleQuery(params.slug)),
  head: ({ loaderData: a }) => {
    if (!a) return { meta: [{ title: "Article" }, { name: "robots", content: "noindex" }] };
    return {
      meta: seo({
        title: a.seo_title || a.title,
        description: a.seo_description || a.excerpt,
        type: "article",
      }),
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: a.title,
            description: a.excerpt,
            datePublished: a.published_at,
            author: { "@type": "Organization", name: a.author_name || SITE_NAME },
            publisher: { "@type": "Organization", name: SITE_NAME },
          }),
        },
      ],
    };
  },
  component: ArticlePage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function ArticlePage() {
  const { slug } = Route.useParams();
  const { data: a } = useSuspenseQuery(articleQuery(slug));
  const { data: site } = useSuspenseQuery(siteQuery);
  const blocks = a.body.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <>
      <article className="pb-24 lg:pb-36">
        <header className="container-x grid-12 pt-12 lg:pt-20">
          <div className="col-span-12 lg:col-span-9">
            <Link to="/articles" className={textLink}>
              <span className="link-line">All articles</span>
            </Link>
            <p className="eyebrow mt-8 text-teal-deep">{a.category}</p>
            <MaskLines as="h1" immediate lines={[a.title]} className="display-lg mt-5 text-navy" />
            <p className="lede mt-6 max-w-2xl text-muted-foreground">{a.excerpt}</p>
            <p className="mt-8 border-t border-border pt-5 text-sm text-muted-foreground">
              <span className="font-medium text-navy">{a.author_name}</span>
              {a.author_role ? ` · ${a.author_role}` : ""} ·{" "}
              <time dateTime={a.published_at}>{formatDate(a.published_at)}</time>
            </p>
          </div>
        </header>
        {a.image_url ? (
          <div className="container-x mt-12">
            <img
              src={a.image_url}
              alt=""
              fetchPriority="high"
              width={1536}
              height={1024}
              className="fade-up aspect-[3/2] w-full bg-secondary object-cover md:aspect-[21/9]"
            />
          </div>
        ) : null}
        <div className="container-x grid-12 mt-14">
          <div className="col-span-12 grid gap-6 text-[1.0625rem] leading-[1.75] text-foreground lg:col-span-7 lg:col-start-4">
            {blocks.map((block, i) =>
              block.startsWith("## ") ? (
                <h2 key={i} className="mt-6 font-display text-2xl tracking-[-0.02em] text-navy">
                  {block.slice(3)}
                </h2>
              ) : (
                <p key={i}>{block}</p>
              ),
            )}
          </div>
        </div>
      </article>
      <AppointmentBand emergencyPhone={site.settings.phone_emergency} />
    </>
  );
}
