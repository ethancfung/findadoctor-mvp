"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { LocateFixed, Search } from "lucide-react";

const knownLocations: Record<string, { lat: number; lng: number; label: string }> = {
  "north york": { lat: 43.7615, lng: -79.4111, label: "North York" },
  "yonge and sheppard": { lat: 43.7615, lng: -79.4111, label: "Yonge and Sheppard" },
  "finch": { lat: 43.7797, lng: -79.4156, label: "Finch" },
  "don mills": { lat: 43.7355, lng: -79.3434, label: "Don Mills" }
};

export function SearchForm() {
  const router = useRouter();
  const [location, setLocation] = useState("North York");
  const [locating, setLocating] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    const match = knownLocations[location.trim().toLowerCase()] ?? knownLocations["north york"];
    router.push(`/search?location=${encodeURIComponent(match.label)}&lat=${match.lat}&lng=${match.lng}`);
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        router.push(`/search?location=Current%20location&lat=${position.coords.latitude}&lng=${position.coords.longitude}`);
      },
      () => setLocating(false)
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto mt-8 flex w-full max-w-3xl flex-col gap-3 sm:flex-row">
      <label className="sr-only" htmlFor="location">
        Location
      </label>
      <input
        id="location"
        value={location}
        onChange={(event) => setLocation(event.target.value)}
        placeholder="Enter a neighbourhood or postal code"
        className="min-h-12 flex-1 rounded border border-line bg-white px-4 text-base shadow-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
      />
      <button className="inline-flex min-h-12 items-center justify-center gap-2 rounded bg-brand px-5 font-semibold text-white">
        <Search className="h-4 w-4" />
        Search
      </button>
      <button
        type="button"
        onClick={useCurrentLocation}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded border border-line bg-white px-5 font-semibold text-ink"
      >
        <LocateFixed className="h-4 w-4" />
        {locating ? "Locating" : "Use my location"}
      </button>
    </form>
  );
}
