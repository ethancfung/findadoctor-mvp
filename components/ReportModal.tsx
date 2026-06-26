"use client";

import { FormEvent, useState } from "react";
import { X } from "lucide-react";
import type { ClinicWithDoctors, Status } from "@/lib/types";

export function ReportModal({ clinic }: { clinic: ClinicWithDoctors }) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>("accepting");
  const [doctorId, setDoctorId] = useState("");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage("Saving update...");
    const response = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clinicId: clinic.id,
        doctorId: doctorId || null,
        reportedStatus: status,
        notes
      })
    });
    setMessage(response.ok ? "Update saved. The clinic status has been recalculated." : "That update could not be saved.");
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="rounded bg-brand px-4 py-3 font-semibold text-white">
        Submit update
      </button>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/35 px-4">
          <form onSubmit={submit} className="w-full max-w-lg rounded bg-white p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-ink">Submit update</h2>
              <button type="button" onClick={() => setOpen(false)} className="rounded p-2 hover:bg-panel" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            <label className="mt-5 block text-sm font-semibold text-ink">
              Availability
              <select value={status} onChange={(event) => setStatus(event.target.value as Status)} className="mt-2 w-full rounded border border-line px-3 py-3">
                <option value="accepting">Accepted as a new patient</option>
                <option value="waitlist">Offered a waitlist</option>
                <option value="not_accepting">Not accepting</option>
              </select>
            </label>
            <label className="mt-4 block text-sm font-semibold text-ink">
              Doctor
              <select value={doctorId} onChange={(event) => setDoctorId(event.target.value)} className="mt-2 w-full rounded border border-line px-3 py-3">
                <option value="">Clinic-level update</option>
                {clinic.doctors.map((doctor) => (
                  <option key={doctor.id} value={doctor.id}>
                    {doctor.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-4 block text-sm font-semibold text-ink">
              Notes
              <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={4} className="mt-2 w-full rounded border border-line px-3 py-3" />
            </label>
            {message && <p className="mt-4 text-sm text-muted">{message}</p>}
            <div className="mt-5 flex justify-end gap-3">
              <button type="button" onClick={() => setOpen(false)} className="rounded border border-line px-4 py-3 font-semibold">
                Close
              </button>
              <button className="rounded bg-brand px-4 py-3 font-semibold text-white">Save update</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
