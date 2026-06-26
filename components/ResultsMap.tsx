"use client";

import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import type { ClinicWithDoctors } from "@/lib/types";
import { statusLabel } from "@/lib/format";

const colorByStatus = {
  accepting: "#059669",
  waitlist: "#f59e0b",
  not_accepting: "#e11d48"
};

const styleUrl = "https://tiles.openfreemap.org/styles/liberty";

export function ResultsMap({
  clinics,
  activeId,
  onActive,
  origin
}: {
  clinics: ClinicWithDoctors[];
  activeId?: string;
  onActive: (id: string) => void;
  origin: { lat: number; lng: number };
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    mapRef.current = new maplibregl.Map({
      container: containerRef.current,
      style: styleUrl,
      center: [origin.lng, origin.lat],
      zoom: 11
    });

    mapRef.current.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [origin.lat, origin.lng]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = clinics.map((clinic) => {
      const markerElement = document.createElement("button");
      markerElement.type = "button";
      markerElement.title = `${clinic.name}: ${statusLabel(clinic.acceptingStatus)}`;
      markerElement.className = "h-8 w-8 rounded-full border-4 border-white shadow-soft transition-transform";
      markerElement.style.background = colorByStatus[clinic.acceptingStatus];
      markerElement.style.transform = clinic.id === activeId ? "scale(1.18)" : "scale(1)";
      markerElement.addEventListener("click", () => onActive(clinic.id));

      return new maplibregl.Marker({ element: markerElement })
        .setLngLat([clinic.lng, clinic.lat])
        .addTo(map);
    });

    const bounds = new maplibregl.LngLatBounds();
    if (clinics.length) clinics.forEach((clinic) => bounds.extend([clinic.lng, clinic.lat]));
    else bounds.extend([origin.lng, origin.lat]);

    map.fitBounds(bounds, { padding: 70, maxZoom: 13, duration: 400 });
  }, [activeId, clinics, onActive, origin.lat, origin.lng]);

  return (
    <div className="relative h-full min-h-[520px] overflow-hidden rounded border border-line bg-[#e7efed] shadow-sm">
      <div ref={containerRef} className="absolute inset-0" />
      <div className="absolute left-4 top-4 rounded bg-white/95 px-3 py-2 text-sm font-semibold text-ink shadow-sm">
        OpenFreeMap
      </div>
    </div>
  );
}
