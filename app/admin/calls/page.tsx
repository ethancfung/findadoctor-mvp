import { RefreshCcw } from "lucide-react";
import { listCallAuditRows } from "@/adapters/db";

export const dynamic = "force-dynamic";

export default async function AdminCallsPage() {
  const calls = await listCallAuditRows(100);

  return (
    <main className="min-h-screen bg-panel px-5 py-6">
      <div className="mx-auto max-w-7xl">
        <div>
          <h1 className="text-3xl font-semibold text-ink">Call audit</h1>
          <p className="mt-2 text-sm text-muted">Last 100 availability calls.</p>
        </div>

        <section className="mt-5 overflow-x-auto rounded border border-line bg-white">
          <table className="w-full min-w-[1100px] border-collapse text-left text-sm">
            <thead className="bg-panel text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Clinic</th>
                <th className="px-4 py-3">Called</th>
                <th className="px-4 py-3">Script</th>
                <th className="px-4 py-3">Outcome</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">IVR</th>
                <th className="px-4 py-3">Recording</th>
                <th className="px-4 py-3">Transcript</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {calls.map((call) => (
                <tr key={call.id} className="align-top">
                  <td className="px-4 py-3 font-semibold text-ink">{call.clinicName}</td>
                  <td className="px-4 py-3 text-muted">{new Date(call.calledAt).toLocaleString()}</td>
                  <td className="px-4 py-3 text-muted">{call.scriptArm ?? "n/a"}</td>
                  <td className="px-4 py-3 text-muted">{call.outcome}</td>
                  <td className="px-4 py-3 text-muted">{call.classifiedStatus ?? "pending"}</td>
                  <td className="px-4 py-3 text-muted">{call.ivrEncountered ? "Yes" : "No"}</td>
                  <td className="px-4 py-3">
                    {call.recordingUrl ? (
                      <a className="font-semibold text-brand" href={call.recordingUrl} target="_blank" rel="noreferrer">
                        Open
                      </a>
                    ) : (
                      <span className="text-muted">None</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <details className="max-w-[360px]">
                      <summary className="cursor-pointer font-semibold text-brand">View</summary>
                      <p className="mt-2 whitespace-pre-wrap text-muted">{call.rawTranscript || "No transcript stored."}</p>
                    </details>
                  </td>
                  <td className="px-4 py-3">
                    <form action={`/api/admin/calls/${call.id}/reclassify`} method="post">
                      <button className="inline-flex items-center gap-2 rounded border border-line bg-white px-3 py-2 font-semibold text-ink" type="submit">
                        <RefreshCcw className="h-4 w-4" />
                        Reclassify
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </main>
  );
}
