import { Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { DepartmentLink, DoctorCard } from "@/lib/content.types";
import { Arrow, DemoTag, textLink } from "./cta";

export const ALL_SPECIALITIES = "all";

export function filterDoctors(doctors: DoctorCard[], q: string, speciality: string): DoctorCard[] {
  const needle = q.trim().toLowerCase();
  return doctors.filter((d) => {
    if (speciality !== ALL_SPECIALITIES && d.department?.slug !== speciality) return false;
    if (needle === "") return true;
    return [d.name, d.qualifications, d.designation, d.department?.name ?? ""]
      .join(" ")
      .toLowerCase()
      .includes(needle);
  });
}

export function DoctorFilters({
  q,
  speciality,
  departments,
  onQ,
  onSpeciality,
}: {
  q: string;
  speciality: string;
  departments: Pick<DepartmentLink, "id" | "slug" | "name">[];
  onQ: (value: string) => void;
  onSpeciality: (value: string) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_16rem]" role="search">
      <div className="relative">
        <label htmlFor="doctor-search" className="sr-only">
          Search doctors by name or speciality
        </label>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-0 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          id="doctor-search"
          type="search"
          value={q}
          onChange={(e) => onQ(e.target.value)}
          placeholder="Search doctors"
          className="h-12 rounded-none border-0 border-b border-input bg-transparent pl-7 text-base shadow-none focus-visible:border-teal focus-visible:ring-0 md:text-base"
        />
      </div>
      <div>
        <label htmlFor="doctor-speciality" className="sr-only">
          Filter by speciality
        </label>
        <Select value={speciality} onValueChange={onSpeciality}>
          <SelectTrigger
            id="doctor-speciality"
            className="h-12 rounded-none border-0 border-b border-input bg-transparent px-0 text-base shadow-none focus:ring-0"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_SPECIALITIES}>All specialities</SelectItem>
            {departments.map((d) => (
              <SelectItem key={d.id} value={d.slug}>
                {d.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

export function DoctorCardView({ doctor }: { doctor: DoctorCard }) {
  return (
    <article className="group/card flex flex-col">
      <Link
        to="/doctors/$slug"
        params={{ slug: doctor.slug }}
        className="block overflow-hidden bg-secondary"
        aria-label={`View profile: ${doctor.name}${doctor.department ? `, ${doctor.department.name}` : ""}`}
      >
        {doctor.image_url ? (
          <img
            src={doctor.image_url}
            alt=""
            loading="lazy"
            decoding="async"
            width={900}
            height={1125}
            className="aspect-[4/5] w-full object-cover transition-transform duration-[1200ms] ease-out group-hover/card:scale-[1.04]"
          />
        ) : (
          <div className="flex aspect-[4/5] items-center justify-center font-display text-5xl text-muted-foreground">
            {doctor.name.replace(/^Dr\.?\s*/i, "").charAt(0)}
          </div>
        )}
      </Link>
      <div className="mt-5 flex flex-1 flex-col">
        {doctor.is_demo ? <DemoTag className="mb-3 self-start text-muted-foreground">Demonstration profile</DemoTag> : null}
        <p className="eyebrow text-teal-deep">{doctor.department?.name ?? doctor.designation}</p>
        <h3 className="mt-2 font-display text-xl tracking-[-0.02em] text-navy">{doctor.name}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{doctor.qualifications}</p>
        <dl className="mt-4 grid gap-1 text-sm text-foreground">
          {doctor.years_experience != null ? (
            <div className="flex gap-2">
              <dt className="text-muted-foreground">Experience</dt>
              <dd>{doctor.years_experience} years</dd>
            </div>
          ) : null}
          {doctor.availability ? (
            <div className="flex gap-2">
              <dt className="shrink-0 text-muted-foreground">Consults</dt>
              <dd>{doctor.availability}</dd>
            </div>
          ) : null}
        </dl>
        <div className="mt-auto flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-4 mt-5">
          <Link to="/doctors/$slug" params={{ slug: doctor.slug }} className={textLink}>
            <span className="link-line">View Profile</span>
          </Link>
          <Link to="/appointments" search={{ doctor: doctor.slug }} className={textLink}>
            <span className="link-line">Book Appointment</span>
            <Arrow />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function DoctorGrid({ doctors }: { doctors: DoctorCard[] }) {
  if (doctors.length === 0) {
    return (
      <p className="border-t border-border py-16 text-center text-muted-foreground">
        No doctors match your search. Try another name or speciality.
      </p>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
      {doctors.map((d) => (
        <DoctorCardView key={d.id} doctor={d} />
      ))}
    </div>
  );
}
