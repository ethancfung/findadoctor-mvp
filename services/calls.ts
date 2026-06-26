import { placeAvailabilityCall } from "@/adapters/callProvider";
import { db, getClinic, insertCallLog, listCallLogs, listStaleClinics, updateClinicStatus, updateLatestCallLog } from "@/adapters/db";
import { classifyTranscript } from "@/services/classification";
import type { ClassifiedStatus, ScriptArm } from "@/lib/types";

export async function getStaleClinics(now = Date.now(), max = 50) {
  const cutoff = new Date(now - 72 * 60 * 60 * 1000).toISOString();
  return listStaleClinics(cutoff, max);
}

export async function queueStaleClinicCalls() {
  const clinics = await getStaleClinics();
  const queued = [];

  for (const clinic of clinics) {
    const result = await placeAvailabilityCall(clinic);
    await insertCallLog({
      id: `call-${crypto.randomUUID()}`,
      clinicId: clinic.id,
      calledAt: new Date().toISOString(),
      outcome: "pending",
      voicemail: false,
      scriptArm: result.scriptArm
    });
    queued.push({ clinicId: clinic.id, providerCallId: result.providerCallId, scriptArm: result.scriptArm });
  }

  return queued;
}

export async function handleCallWebhook(input: {
  clinicId: string;
  transcript: string;
  outcome?: string;
  voicemail?: boolean;
  scriptArm?: ScriptArm;
}) {
  const clinic = await getClinic(input.clinicId);
  if (!clinic) throw new Error("Clinic not found");

  const classifiedStatus = await classifyTranscript(input.transcript);
  await updateLatestCallLog({
    clinicId: input.clinicId,
    transcript: input.transcript,
    classifiedStatus,
    voicemail: input.voicemail ?? classifiedStatus === "no_answer",
    outcome: isClinicStatus(classifiedStatus) ? "answered_classified" : "no_answer",
    scriptArm: input.scriptArm
  });

  if (isClinicStatus(classifiedStatus)) {
    await updateClinicStatus(clinic.id, classifiedStatus, "ai_call", new Date().toISOString());
  }

  return { clinic, classifiedStatus };
}

function isClinicStatus(status: ClassifiedStatus): status is "accepting" | "waitlist" | "not_accepting" {
  return status !== "no_answer";
}

export async function getAnsweredClassifiedRateByArm() {
  const callLogs = await listCallLogs();
  const initial = {
    named: { placed: 0, answeredClassified: 0, rate: 0 },
    control: { placed: 0, answeredClassified: 0, rate: 0 }
  };

  const counts = callLogs.reduce<Record<ScriptArm, { placed: number; answeredClassified: number; rate: number }>>(
    (acc, call) => {
      if (!call.scriptArm) return acc;
      acc[call.scriptArm].placed += 1;
      if (call.classifiedStatus && isClinicStatus(call.classifiedStatus)) {
        acc[call.scriptArm].answeredClassified += 1;
      }
      return acc;
    },
    initial
  );

  counts.named.rate = counts.named.placed === 0 ? 0 : counts.named.answeredClassified / counts.named.placed;
  counts.control.rate = counts.control.placed === 0 ? 0 : counts.control.answeredClassified / counts.control.placed;
  return counts;
}
