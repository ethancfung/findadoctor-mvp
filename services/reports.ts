import { db, getClinic, getUserReports, insertUserReport, submitUserReportRpc, updateClinicStatus, usesSupabaseServiceRole, hasSupabaseServerConfig } from "@/adapters/db";
import type { Status, UserReport } from "@/lib/types";

export type ReportInput = {
  clinicId: string;
  doctorId?: string | null;
  reportedStatus: Status;
  notes?: string;
  reporterIp: string;
};

export function deriveWasAccepted(status: Status) {
  return status === "accepting" || status === "waitlist";
}

export function recalculateStatusFromReports(reports: Pick<UserReport, "reportedStatus" | "reportedAt">[]): Status {
  const recent = [...reports]
    .sort((a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime())
    .slice(0, 10);

  if (recent.length === 0) return "not_accepting";

  const counts = recent.reduce<Record<Status, number>>(
    (acc, report) => {
      acc[report.reportedStatus] += 1;
      return acc;
    },
    { accepting: 0, waitlist: 0, not_accepting: 0 }
  );

  const order: Status[] = ["accepting", "waitlist", "not_accepting"];
  return order.sort((a, b) => counts[b] - counts[a])[0];
}

export function assertReportAllowed(ip: string, now = Date.now()) {
  const oneHourAgo = now - 60 * 60 * 1000;
  const bucket = (db.reportBuckets.get(ip) ?? ([] as number[])).filter((time) => time > oneHourAgo);
  if (bucket.length >= 5) {
    throw new Error("Too many updates from this connection. Try again later.");
  }
  bucket.push(now);
  db.reportBuckets.set(ip, bucket);
}

export async function submitReport(input: ReportInput) {
  const clinic = await getClinic(input.clinicId);
  if (!clinic) throw new Error("Clinic not found");

  assertReportAllowed(input.reporterIp);

  const report: UserReport = {
    id: `report-${crypto.randomUUID()}`,
    clinicId: input.clinicId,
    doctorId: input.doctorId ?? null,
    wasAccepted: deriveWasAccepted(input.reportedStatus),
    reportedStatus: input.reportedStatus,
    reportedAt: new Date().toISOString(),
    notes: input.notes,
    reporterIp: input.reporterIp
  };

  if (hasSupabaseServerConfig && !usesSupabaseServiceRole) {
    return submitUserReportRpc(report);
  }

  await insertUserReport(report);
  const clinicReports = await getUserReports(input.clinicId);
  const acceptingStatus = recalculateStatusFromReports(clinicReports);
  const updatedClinic = await updateClinicStatus(input.clinicId, acceptingStatus, "user_report", report.reportedAt);

  return { report, clinic: updatedClinic };
}
