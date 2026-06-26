"use client";

import { useMemo, useState } from "react";
import { List, Map, SlidersHorizontal } from "lucide-react";
import { ClinicCard } from "@/components/ClinicCard";
import { ResultsMap } from "@/components/ResultsMap";
import type { ClinicWithDoctors, Status } from "@/lib/types";

const statuses: Array<{ label: string; value: Status }> = [
  { label: "Accepting patients", value: "accepting" },
  { label: "Waitlist", value: "waitlist" },
  { label: "Not accepting", value: "not_accepting" }
];

export function ResultsClient({
  clinics,
  location,
  origin
}: {
  clinics: ClinicWithDoctors[];
  location: string;
  origin: { lat: number; lng: number };
}) {
  const [activeId, setActiveId] = useState(clinics[0]?.id);
  const [view, setView] = useState<"list" | "map">("list");
  const [status, setStatus] = useState<Status | "">("");
  const [withinFive, setWithinFive] = useState(false);
  const [language, setLanguage] = useState("");
  const [femaleDoctor, setFemaleDoctor] = useState(false);

  const languages = useMemo(() => Array.from(new Set(clinics.flatMap((clinic) => clinic.languages))).sort(), [clinics]);
  const filtered = clinics
    .filter((clinic) => !status || clinic.acceptingStatus === status)
    .filter((clinic) => !withinFive || (clinic.distanceMeters ?? 0) <= 5000)
    .filter((clinic) => !language || clinic.languages.includes(language))
    .filter((clinic) => !femaleDoctor || clinic.doctors.some((doctor) => doctor.gender === "female"));

  return (
    <div className="min-h-[calc(100vh-76px)]">
      <div className="border-b border-line bg-white px-5 py-4">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm text-muted">Search results near</p>
            <h1 className="text-2xl font-semibold text-ink">{location}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-muted">
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </span>
            {statuses.map((item) => (
              <button
                key={item.value}
                onClick={() => setStatus(status === item.value ? "" : item.value)}
                className={`rounded-full border px-3 py-2 text-sm font-semibold ${
                  status === item.value ? "border-brand bg-brand text-white" : "border-line bg-white text-ink"
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              onClick={() => setWithinFive((value) => !value)}
              className={`rounded-full border px-3 py-2 text-sm font-semibold ${
                withinFive ? "border-brand bg-brand text-white" : "border-line bg-white text-ink"
              }`}
            >
              Within 5 km
            </button>
            <button
              onClick={() => setFemaleDoctor((value) => !value)}
              className={`rounded-full border px-3 py-2 text-sm font-semibold ${
                femaleDoctor ? "border-brand bg-brand text-white" : "border-line bg-white text-ink"
              }`}
            >
              Female doctor
            </button>
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              className="min-h-10 rounded-full border border-line bg-white px-3 text-sm font-semibold text-ink"
            >
              <option value="">Any language</option>
              {languages.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 rounded border border-line bg-white p-1 lg:hidden">
            <button onClick={() => setView("list")} className={`inline-flex items-center justify-center gap-2 rounded px-4 py-2 text-sm font-semibold ${view === "list" ? "bg-panel" : ""}`}>
              <List className="h-4 w-4" />
              List
            </button>
            <button onClick={() => setView("map")} className={`inline-flex items-center justify-center gap-2 rounded px-4 py-2 text-sm font-semibold ${view === "map" ? "bg-panel" : ""}`}>
              <Map className="h-4 w-4" />
              Map
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl lg:grid-cols-[52fr_48fr]">
        <section className={`${view === "map" ? "hidden" : "block"} max-h-[calc(100vh-174px)] overflow-y-auto p-4 lg:block`}>
          <div className="space-y-3">
            {filtered.map((clinic) => (
              <div key={clinic.id} onMouseEnter={() => setActiveId(clinic.id)} onFocus={() => setActiveId(clinic.id)}>
                <ClinicCard clinic={clinic} active={clinic.id === activeId} href={`/clinic/${clinic.id}?lat=${origin.lat}&lng=${origin.lng}&location=${encodeURIComponent(location)}`} />
              </div>
            ))}
            {filtered.length === 0 && <p className="rounded border border-line bg-white p-5 text-muted">No clinics match those filters.</p>}
          </div>
        </section>
        <section className={`${view === "list" ? "hidden" : "block"} min-h-[calc(100vh-174px)] p-4 lg:block`}>
          <ResultsMap clinics={filtered} activeId={activeId} onActive={setActiveId} origin={origin} />
        </section>
      </div>
    </div>
  );
}
