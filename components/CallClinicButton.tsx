"use client";

import { Phone } from "lucide-react";

export function CallClinicButton({ clinicId, phone }: { clinicId: string; phone: string }) {
  function trackClick() {
    fetch(`/api/clinics/${clinicId}/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event: "call_click" })
    }).catch(() => undefined);
  }

  return (
    <a onClick={trackClick} href={`tel:${phone}`} className="inline-flex items-center justify-center gap-2 rounded bg-brand px-4 py-3 font-semibold text-white">
      <Phone className="h-4 w-4" />
      Call clinic
    </a>
  );
}
