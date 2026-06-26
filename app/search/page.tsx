import { Logo } from "@/components/Logo";
import { ResultsClient } from "@/components/ResultsClient";
import { TrackShownClinics } from "@/components/TrackShownClinics";
import { searchClinics } from "@/services/clinicSearch";

export default async function SearchPage({
  searchParams
}: {
  searchParams: Promise<{ lat?: string; lng?: string; location?: string }>;
}) {
  const query = await searchParams;
  const lat = Number(query.lat ?? 43.7615);
  const lng = Number(query.lng ?? -79.4111);
  const location = query.location ?? "North York";
  const clinics = await searchClinics({ lat, lng, radius: 18000 });

  return (
    <main>
      <header className="border-b border-line bg-white px-5 py-5">
        <div className="mx-auto max-w-7xl">
          <Logo />
        </div>
      </header>
      <TrackShownClinics clinicIds={clinics.map((clinic) => clinic.id)} />
      <ResultsClient clinics={clinics} location={location} origin={{ lat, lng }} />
    </main>
  );
}
