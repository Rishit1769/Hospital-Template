import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Reveal } from "@/components/motion";
import { PageHeader } from "@/components/site/page-header";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { articlesQuery } from "@/lib/content.queries";
import { formatDate } from "@/lib/format";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/articles/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(articlesQuery),
  head: () => ({
    meta: seo({
      title: "Health Articles",
      description:
        "Articles on preventive healthcare and medical awareness, written and reviewed by the hospital's team.",
    }),
  }),
  component: Articles,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Articles() {
  const { data: articles } = useSuspenseQuery(articlesQuery);
  const [lead, ...rest] = articles;
  return (
    <>
      <PageHeader
        eyebrow="Health and wellness"
        lines={["Reading for", "better health."]}
        intro="Plain-language articles on staying well, recognising warning signs and preparing for care."
      />
      <div className="container-x pb-24 lg:pb-36">
        {!lead ? (
          <p className="border-t border-border py-16 text-muted-foreground">
            Articles will be published here soon.
          </p>
        ) : (
          <>
            <Link to="/articles/$slug" params={{ slug: lead.slug }} className="group grid-12 items-center gap-y-8 border-t border-border py-12">
              <div className="col-span-12 overflow-hidden bg-secondary lg:col-span-7">
                <img
                  src={lead.image_url}
                  alt=""
                  fetchPriority="high"
                  width={1536}
                  height={1024}
                  className="aspect-[3/2] w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="col-span-12 lg:col-span-4 lg:col-start-9">
                <p className="eyebrow text-teal-deep">{lead.category}</p>
                <h2 className="display-md mt-4 text-navy">{lead.title}</h2>
                <p className="mt-4 leading-relaxed text-muted-foreground">{lead.excerpt}</p>
                <p className="mt-6 text-sm text-muted-foreground">
                  {lead.author_name} · {formatDate(lead.published_at)}
                </p>
              </div>
            </Link>
            <ul className="grid gap-x-8 gap-y-14 border-t border-border pt-12 md:grid-cols-3">
              {rest.map((a) => (
                <li key={a.id}>
                  <Reveal>
                    <Link to="/articles/$slug" params={{ slug: a.slug }} className="group block">
                      <div className="overflow-hidden bg-secondary">
                        <img
                          src={a.image_url}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          width={1536}
                          height={1024}
                          className="aspect-[3/2] w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
                        />
                      </div>
                      <p className="eyebrow mt-6 text-teal-deep">{a.category}</p>
                      <h2 className="mt-3 font-display text-2xl tracking-[-0.02em] text-navy">{a.title}</h2>
                      <p className="mt-3 leading-relaxed text-muted-foreground">{a.excerpt}</p>
                      <p className="mt-4 text-sm text-muted-foreground">
                        {a.author_name} · {formatDate(a.published_at)}
                      </p>
                    </Link>
                  </Reveal>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </>
  );
}
