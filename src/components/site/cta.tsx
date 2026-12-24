import { cva } from "class-variance-authority";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Button-style classes for links and buttons across the public site. */
export const cta = cva(
  "group inline-flex items-center justify-center gap-3 rounded-sm text-sm font-medium tracking-[0.01em] whitespace-nowrap transition-colors duration-300 disabled:pointer-events-none disabled:opacity-60",
  {
    variants: {
      variant: {
        teal: "bg-teal text-teal-foreground hover:bg-teal-deep",
        navy: "bg-navy text-navy-foreground hover:bg-foreground",
        light: "bg-surface text-navy hover:bg-secondary",
        ghostLight:
          "border border-navy-foreground/45 text-navy-foreground hover:bg-navy-foreground hover:text-navy",
        outline:
          "border border-navy/25 text-navy hover:border-navy hover:bg-navy hover:text-navy-foreground",
      },
      size: { md: "h-12 px-6", sm: "h-10 px-4", lg: "h-14 px-8" },
    },
    defaultVariants: { variant: "teal", size: "md" },
  },
);

export const textLink =
  "group inline-flex items-center gap-2 text-sm font-medium text-teal-deep transition-colors hover:text-navy";

export function Arrow({ className }: { className?: string }) {
  return (
    <ArrowRight
      aria-hidden="true"
      className={cn(
        "size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1",
        className,
      )}
    />
  );
}

export function DemoTag({ children = "Demonstration content", className }: { children?: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-block border-l-2 border-teal pl-2 text-[0.6875rem] font-medium tracking-[0.14em] uppercase opacity-80",
        className,
      )}
    >
      {children}
    </span>
  );
}
