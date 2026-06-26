import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import { formatDistance, freshness } from "@/lib/format";
import type { ClinicWithDoctors } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";

export function ClinicCard({
  clinic,
  active,
  href
}: {
  clinic: ClinicWithDoctors;
  active?: boolean;
  href: string;
}) {
  return (
    <Link
      href={href}
      className={`block rounded border bg-white p-4 shadow-sm transition hover:border-brand ${
        active ? "border-brand ring-2 ring-brand/20" : "border-line"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-muted">{clinic.doctors.map((doctor) => doctor.name).join(", ")}</p>
          <h2 className="mt-1 text-lg font-semibold text-ink">{clinic.name}</h2>
        </div>
        <StatusBadge status={clinic.acceptingStatus} />
      </div>
      <div className="mt-3 flex flex-wrap gap-3 text-sm text-muted">
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-4 w-4" />
          {formatDistance(clinic.distanceMeters)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Phone className="h-4 w-4" />
          {clinic.phone}
        </span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {clinic.languages.map((language) => (
          <span key={language} className="rounded bg-panel px-2 py-1 text-xs text-muted">
            {language}
          </span>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted">{freshness(clinic.statusUpdatedAt)} via {clinic.statusSource.replace("_", " ")}</p>
    </Link>
  );
}
