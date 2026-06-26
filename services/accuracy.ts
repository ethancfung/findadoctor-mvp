import { getClinicAccuracySummary } from "@/adapters/db";
import type { ClassifiedStatus, UserReport } from "@/lib/types";

export function calculateAccuracyScore(reports: UserReport[], latestAiStatus?: ClassifiedStatus) {
  if (!latestAiStatus || latestAiStatus === "no_answer" || reports.length === 0) return null;

  const agreeing = reports.filter((report) => {
    if (report.wasAccepted === true) return latestAiStatus === "accepting" || latestAiStatus === "waitlist";
    if (report.wasAccepted === false) return latestAiStatus === "not_accepting";
    return false;
  }).length;

  return Math.round((agreeing / reports.length) * 100);
}

export async function getClinicAccuracy(clinicId: string) {
  const summary = await getClinicAccuracySummary(clinicId);

  if ("accuracyScore" in summary) {
    return summary;
  }

  const { reports, latestAiCall } = summary;

  return {
    accuracyScore: calculateAccuracyScore(reports, latestAiCall?.classifiedStatus),
    totalReports: reports.length,
    lastAiCallAt: latestAiCall?.calledAt ?? null
  };
}
