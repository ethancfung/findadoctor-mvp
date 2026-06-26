import { listClinicsWithDoctors } from "@/adapters/db";
import type { ClinicWithDoctors, SearchFilters } from "@/lib/types";

const earthRadiusMeters = 6371000;

export function distanceMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);
  const deltaLat = toRadians(b.lat - a.lat);
  const deltaLng = toRadians(b.lng - a.lng);
  const h =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLng / 2) ** 2;

  return 2 * earthRadiusMeters * Math.asin(Math.sqrt(h));
}

export async function searchClinics(filters: SearchFilters): Promise<ClinicWithDoctors[]> {
  const radius = filters.radius ?? 5000;
  const origin = { lat: filters.lat, lng: filters.lng };
  const clinics = await listClinicsWithDoctors();

  return clinics
    .map((clinic) => ({
      ...clinic,
      distanceMeters: distanceMeters(origin, clinic)
    }))
    .filter((clinic) => clinic.distanceMeters <= radius)
    .filter((clinic) => !filters.status || clinic.acceptingStatus === filters.status)
    .filter((clinic) => !filters.language || clinic.languages.includes(filters.language))
    .filter((clinic) => !filters.femaleDoctor || clinic.doctors.some((doctor) => doctor.gender === "female"))
    .sort((a, b) => a.distanceMeters - b.distanceMeters)
    .slice(0, 50);
}

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}
