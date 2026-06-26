"use client";

import { useEffect } from "react";

export function TrackShownClinics({ clinicIds }: { clinicIds: string[] }) {
  useEffect(() => {
    clinicIds.forEach((id) => {
      fetch(`/api/clinics/${id}/track`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: "page_view" })
      }).catch(() => undefined);
    });
  }, [clinicIds]);

  return null;
}
