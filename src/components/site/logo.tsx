import { cn } from "@/lib/utils";

export function Logo({
  shortName,
  fullName,
  className,
}: {
  shortName: string;
  fullName: string;
  className?: string;
}) {
  const rest = fullName.replace(shortName, "").trim();
  return (
    <span className={cn("flex items-center gap-3", className)}>
      <svg viewBox="0 0 40 40" className="size-9 shrink-0" aria-hidden="true">
        <rect x="0.75" y="0.75" width="38.5" height="38.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10 29 20 10l10 19M14.7 21.5h10.6" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="font-display text-lg font-semibold tracking-[-0.02em]">{shortName}</span>
        {rest ? (
          <span className="mt-1 text-[0.625rem] font-medium tracking-[0.16em] uppercase opacity-75">
            {rest}
          </span>
        ) : null}
      </span>
    </span>
  );
}
