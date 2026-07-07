import { placeAvailabilityCall } from "@/adapters/callProvider";
import {
  getCallLogByProviderCallId,
  getClinic,
  incrementNoAnswer,
  insertCallLog,
  listCallLogs,
  listStaleClinics,
  markCallAttempt,
  updateCallLogByProviderCallId,
  updateClinicStatus
} from "@/adapters/db";
import { classifyTranscript } from "@/services/classification";
import type { ClassifiedStatus, ScriptArm } from "@/lib/types";

export async function getStaleClinics(now = Date.now(), max = 50) {
  const stalenessHours = Number(process.env.CALL_STALENESS_HOURS ?? 72);
  const cutoff = new Date(now - stalenessHours * 60 * 60 * 1000).toISOString();
  return listStaleClinics(cutoff, max);
}

export async function queueStaleClinicCalls() {
  const clinics = await getStaleClinics();
  const queued = [];

  for (const clinic of clinics) {
    const calledAt = new Date().toISOString();
    const result = await placeAvailabilityCall(clinic);
    await insertCallLog({
      id: `call-${crypto.randomUUID()}`,
      clinicId: clinic.id,
      providerCallId: result.providerCallId,
      calledAt,
      outcome: "pending",
      voicemail: false,
      scriptArm: result.scriptArm,
      ivrEncountered: false,
      recordingUrl: null
    });
    await markCallAttempt(clinic.id, calledAt);
    queued.push({ clinicId: clinic.id, providerCallId: result.providerCallId, scriptArm: result.scriptArm });
  }

  return queued;
}

export async function handleCallWebhook(input: {
  providerCallId: string;
  transcript: string;
  outcome?: string;
  voicemail?: boolean;
  noAnswer?: boolean;
  ivrEncountered?: boolean;
  recordingUrl?: string | null;
  scriptArm?: ScriptArm;
}) {
  const call = await getCallLogByProviderCallId(input.providerCallId);
  if (!call) throw new Error("Call log not found");

  const clinic = await getClinic(call.clinicId);
  if (!clinic) throw new Error("Clinic not found");

  const ivrEncountered = Boolean(input.ivrEncountered || input.outcome === "ivr_dead_end" || /\b(ivr|phone menu|press \d|menu loop|could not reach a person)\b/i.test(input.transcript));
  const classifiedStatus = ivrEncountered
    ? "no_answer"
    : await classifyTranscript({ transcript: input.transcript, voicemail: input.voicemail, noAnswer: input.noAnswer || input.outcome === "no_answer" });
  const outcome = ivrEncountered ? "ivr_dead_end" : isClinicStatus(classifiedStatus) ? "answered_classified" : "no_answer";

  await updateCallLogByProviderCallId({
    providerCallId: input.providerCallId,
    transcript: input.transcript,
    classifiedStatus,
    voicemail: input.voicemail ?? classifiedStatus === "no_answer",
    outcome,
    ivrEncountered,
    recordingUrl: input.recordingUrl
  });

  if (isClinicStatus(classifiedStatus)) {
    await updateClinicStatus(clinic.id, classifiedStatus, "ai_call", new Date().toISOString());
  } else {
    await incrementNoAnswer(clinic.id, new Date().toISOString());
  }

  return { clinic, classifiedStatus };
}

function isClinicStatus(status: ClassifiedStatus): status is "accepting" | "waitlist" | "not_accepting" {
  return status !== "no_answer";
}

export async function getAnsweredClassifiedRateByArm() {
  const callLogs = await listCallLogs();
  const initial = {
    named_full: { placed: 0, answeredClassified: 0, rate: 0 },
    named_soft: { placed: 0, answeredClassified: 0, rate: 0 }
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

  counts.named_full.rate = counts.named_full.placed === 0 ? 0 : counts.named_full.answeredClassified / counts.named_full.placed;
  counts.named_soft.rate = counts.named_soft.placed === 0 ? 0 : counts.named_soft.answeredClassified / counts.named_soft.placed;
  return counts;
}
