import type { ReactNode } from "react";
import { MaskLines, RevealImage } from "@/components/motion";

/** The editorial opening of an inner page. */
export function PageHeader({
  eyebrow,
  lines,
  intro,
  image,
  imageAlt = "",
  children,
}: {
  eyebrow: string;
  lines: string[];
  intro?: string;
  image?: string;
  imageAlt?: string;
  children?: ReactNode;
}) {
  return (
    <section className="container-x pt-12 pb-14 lg:pt-20 lg:pb-20">
      <div className="grid-12 gap-y-8">
        <div className="col-span-12 lg:col-span-8">
          <p className="eyebrow fade-up text-teal-deep">{eyebrow}</p>
          <MaskLines as="h1" lines={lines} immediate delay={80} className="display-lg mt-6 text-navy" />
        </div>
        {intro || children ? (
          <div
            className="fade-up col-span-12 flex flex-col justify-end gap-6 lg:col-span-4"
            style={{ animationDelay: "320ms" }}
          >
            {intro ? <p className="lede text-muted-foreground">{intro}</p> : null}
            {children}
          </div>
        ) : null}
      </div>
      {image ? (
        <RevealImage
          src={image}
          alt={imageAlt}
          priority
          parallax
          className="mt-12 aspect-[4/3] md:aspect-[21/9] lg:mt-16"
        />
      ) : null}
    </section>
  );
}

export function Section({
  children,
  className = "",
  tone = "plain",
}: {
  children: ReactNode;
  className?: string;
  tone?: "plain" | "white" | "navy";
}) {
  const toneClass =
    tone === "white" ? "bg-surface" : tone === "navy" ? "bg-navy text-navy-foreground" : "";
  return (
    <section className={`${toneClass} py-20 lg:py-32 ${className}`}>
      <div className="container-x">{children}</div>
    </section>
  );
}
