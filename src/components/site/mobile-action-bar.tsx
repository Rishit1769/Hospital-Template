import { Link } from "@tanstack/react-router";
import { Phone } from "lucide-react";
import { telHref } from "@/lib/format";

/** Keeps emergency contact and appointment access one tap away on phones. */
export function MobileActionBar({ emergencyPhone }: { emergencyPhone: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
      <a
        href={telHref(emergencyPhone)}
        className="flex h-14 items-center justify-center gap-2 text-sm font-semibold text-emergency"
      >
        <Phone aria-hidden="true" className="size-4" />
        Emergency
      </a>
      <Link
        to="/appointments"
        className="flex h-14 items-center justify-center bg-teal text-sm font-semibold text-teal-foreground"
      >
        Book Appointment
      </Link>
    </div>
  );
}
