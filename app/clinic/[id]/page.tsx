import Link from "next/link";
import { ArrowLeft, ExternalLink, MapPin } from "lucide-react";
import { getClinicWithDoctors } from "@/adapters/db";
import { CallClinicButton } from "@/components/CallClinicButton";
import { ReportModal } from "@/components/ReportModal";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDistance, freshness } from "@/lib/format";
import { distanceMeters } from "@/services/clinicSearch";
import { getClinicAccuracy } from "@/services/accuracy";
import { isOpenNow } from "@/services/hours";

const dayLabels = {
  mon: "Mon",
  tue: "Tue",
  wed: "Wed",
  thu: "Thu",
  fri: "Fri",
  sat: "Sat",
  sun: "Sun"
};

export default async function ClinicPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ lat?: string; lng?: string; location?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const clinic = await getClinicWithDoctors(id);
  if (!clinic) {
    return <main className="p-8">Clinic not found.</main>;
  }

  const lat = Number(query.lat ?? clinic.lat);
  const lng = Number(query.lng ?? clinic.lng);
  const distance = distanceMeters({ lat, lng }, clinic);
  const accuracy = await getClinicAccuracy(clinic.id);
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${clinic.address}, ${clinic.city}, ON`)}`;

  return (
    <main className="min-h-screen px-5 py-6">
      <div className="mx-auto max-w-5xl">
        <Link href={`/search?location=${encodeURIComponent(query.location ?? "North York")}&lat=${lat}&lng=${lng}`} className="inline-flex items-center gap-2 text-sm font-semibold text-brand">
          <ArrowLeft className="h-4 w-4" />
          Back to results
        </Link>

        <section className="mt-5 rounded border border-line bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl font-semibold text-ink">{clinic.name}</h1>
                <StatusBadge status={clinic.acceptingStatus} />
              </div>
              <p className="mt-3 flex items-center gap-2 text-muted">
                <MapPin className="h-4 w-4" />
                {clinic.address}, {clinic.city} · {formatDistance(distance)}
              </p>
              <p className="mt-2 text-sm font-semibold text-ink">{isOpenNow(clinic.hours) ? "Open now" : "Closed now"}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <CallClinicButton clinicId={clinic.id} phone={clinic.phone} />
              <a href={directions} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded border border-line bg-white px-4 py-3 font-semibold text-ink">
                <ExternalLink className="h-4 w-4" />
                Get directions
              </a>
              <ReportModal clinic={clinic} />
            </div>
          </div>
        </section>

        <div className="mt-5 grid gap-5 lg:grid-cols-[2fr_1fr]">
          <section className="rounded border border-line bg-white p-5">
            <h2 className="text-xl font-semibold text-ink">Doctors</h2>
            <div className="mt-4 divide-y divide-line">
              {clinic.doctors.map((doctor) => (
                <div key={doctor.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-ink">{doctor.name}</p>
                      <p className="text-sm text-muted">{doctor.specialty} · CPSO {doctor.cpsoNumber}</p>
                    </div>
                    <StatusBadge status={doctor.acceptingNewPatients ? "accepting" : clinic.acceptingStatus} />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {doctor.languages.map((language) => (
                      <span key={language} className="rounded bg-panel px-2 py-1 text-xs text-muted">
                        {language}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <aside className="space-y-5">
            <section className="rounded border border-line bg-white p-5">
              <h2 className="text-xl font-semibold text-ink">Data freshness</h2>
              <p className="mt-3 text-sm text-muted">{freshness(clinic.statusUpdatedAt)}</p>
              <p className="mt-2 text-sm text-muted">Last AI call: {accuracy.lastAiCallAt ? new Date(accuracy.lastAiCallAt).toLocaleDateString() : "Not yet called"}</p>
              <p className="mt-2 text-sm text-muted">User reports: {accuracy.totalReports}</p>
              {accuracy.accuracyScore != null && <p className="mt-2 text-sm font-semibold text-ink">Accuracy score: {accuracy.accuracyScore}%</p>}
            </section>

            <section className="rounded border border-line bg-white p-5">
              <h2 className="text-xl font-semibold text-ink">Hours</h2>
              <div className="mt-4 space-y-2">
                {Object.entries(clinic.hours).map(([day, hours]) => (
                  <div key={day} className="flex justify-between gap-4 text-sm">
                    <span className="font-semibold text-ink">{dayLabels[day as keyof typeof dayLabels]}</span>
                    <span className="text-muted">{hours ? `${hours.open} - ${hours.close}` : "Closed"}</span>
                  </div>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
