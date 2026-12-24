import { useRef, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useScrollMotion } from "@/lib/motion";

/** Fades content up as it enters the viewport; `stagger` animates each direct child in turn. */
export function Reveal({
  children,
  className,
  stagger = false,
}: {
  children: ReactNode;
  className?: string;
  stagger?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollMotion(ref, ({ gsap }, el) => {
    gsap.from(stagger ? Array.from(el.children) : el, {
      y: 28,
      opacity: 0,
      duration: 0.9,
      ease: "power3.out",
      stagger: 0.09,
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
  });
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * A headline whose lines rise from behind a mask. `immediate` plays on page
 * load (for the top of a page); otherwise it plays when scrolled into view.
 */
export function MaskLines({
  lines,
  as: Tag = "h2",
  className,
  wrapClassName,
  immediate = false,
  delay = 0,
}: {
  lines: string[];
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  /** Layout classes for the element that sits in the parent grid or flex row. */
  wrapClassName?: string;
  immediate?: boolean;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollMotion(ref, ({ gsap }, el) => {
    if (immediate) return;
    gsap.from(el.querySelectorAll(".line-mask > span"), {
      yPercent: 105,
      duration: 1.1,
      ease: "power4.out",
      stagger: 0.11,
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
  });
  return (
    <div ref={ref} className={wrapClassName}>
      <Tag className={className}>
        {lines.map((line, i) => (
          <span
            key={`${i}-${line}`}
            className={cn("line-mask", immediate && "line-rise")}
            style={immediate ? ({ "--d": `${delay + i * 110}ms` } as CSSProperties) : undefined}
          >
            <span>{line}</span>
          </span>
        ))}
      </Tag>
    </div>
  );
}

/** An image revealed by a clipping mask, with optional gentle parallax and hover zoom. */
export function RevealImage({
  src,
  alt,
  className,
  parallax = false,
  priority = false,
  width = 1536,
  height = 1024,
}: {
  src: string;
  alt: string;
  className?: string;
  parallax?: boolean;
  priority?: boolean;
  width?: number;
  height?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollMotion(ref, ({ gsap }, el) => {
    const img = el.querySelector("img");
    if (!img) return;
    if (!priority) {
      const trigger = { trigger: el, start: "top 90%", once: true };
      gsap.fromTo(
        el,
        { clipPath: "inset(100% 0% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "power4.out", scrollTrigger: trigger },
      );
      gsap.fromTo(
        img,
        { scale: 1.22 },
        { scale: parallax ? 1.12 : 1, duration: 1.7, ease: "power3.out", scrollTrigger: trigger },
      );
    } else if (parallax) {
      gsap.set(img, { scale: 1.12 });
    }
    if (parallax) {
      gsap.fromTo(
        img,
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    }
  }, [priority, parallax]);
  return (
    <div ref={ref} className={cn("relative overflow-hidden bg-secondary", className)}>
      {src ? (
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
          decoding="async"
          className="size-full object-cover"
        />
      ) : null}
    </div>
  );
}

const numberFormat = new Intl.NumberFormat("en-IN");

/** Counts up to a verified figure when it scrolls into view. */
export function Counter({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useScrollMotion(
    ref,
    ({ gsap }, el) => {
      const state = { v: 0 };
      el.textContent = "0";
      gsap.to(state, {
        v: value,
        duration: 1.8,
        ease: "power2.out",
        onUpdate: () => {
          el.textContent = numberFormat.format(Math.round(state.v));
        },
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
      });
    },
    [value],
  );
  return (
    <span ref={ref} className={className}>
      {numberFormat.format(value)}
    </span>
  );
}
