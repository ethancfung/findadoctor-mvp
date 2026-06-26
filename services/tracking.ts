import { track } from "@/adapters/analytics";
import { db, getClinic, incrementClinicCounter } from "@/adapters/db";

export async function trackClinicEvent(clinicId: string, event: "page_view" | "call_click", ip: string) {
  const existingClinic = await getClinic(clinicId);
  const clinicName = existingClinic?.name;
  const clinic = existingClinic;
  if (!clinic) throw new Error("Clinic not found");

  const key = `${ip}:${clinicId}:${event}`;
  const now = Date.now();
  const oneMinuteAgo = now - 60 * 1000;
  const bucket = (db.trackBuckets.get(key) ?? ([] as number[])).filter((time) => time > oneMinuteAgo);
  if (bucket.length >= 20) throw new Error("Too many tracking events");
  bucket.push(now);
  db.trackBuckets.set(key, bucket);

  if (event === "page_view") {
    const updated = await incrementClinicCounter(clinicId, "pageViews");
    track("clinic_viewed", { clinic_id: clinic.id, clinic_name: clinicName });
    return updated;
  } else {
    const updated = await incrementClinicCounter(clinicId, "callClicks");
    track("call_button_clicked", { clinic_id: clinic.id, clinic_name: clinicName });
    return updated;
  }
}
