import type { Clinic, ScriptArm } from "@/lib/types";

export type CallProviderResult = {
  providerCallId: string;
  status: "queued";
  script: string;
  voice: string;
  scriptArm: ScriptArm;
};

export const SCRIPT_ARMS: Record<ScriptArm, string> = {
  named:
    `You are calling on behalf of FindADoctor.ca. Speak naturally and warmly. ` +
    `Say: "Hi, this is FindADoctor dot C-A calling - quick question, is your clinic currently accepting new family medicine patients?" ` +
    `Listen. If yes, say "Great, thank you so much" and end. ` +
    `If no, ask "No problem - do you keep a waitlist?" then thank them and end. ` +
    `Keep it under fifteen seconds. Do not pitch anything. Do not say anything beyond this.`,

  control:
    `You are calling a medical clinic. Speak naturally and warmly. ` +
    `Say: "Hi, quick question - is your clinic currently accepting new family medicine patients?" ` +
    `Listen. If yes, say "Great, thank you so much" and end. ` +
    `If no, ask "No problem - do you keep a waitlist?" then thank them and end. ` +
    `Keep it under fifteen seconds. Do not pitch anything. Do not say anything beyond this.`
};

export async function placeAvailabilityCall(clinic: Clinic): Promise<CallProviderResult> {
  const callPlan = buildAvailabilityCallPlan();

  if (!process.env.BLAND_AI_API_KEY) {
    return {
      providerCallId: `stub-${clinic.id}-${Date.now()}`,
      status: "queued",
      ...callPlan
    };
  }

  void clinic;
  throw new Error("Bland AI adapter is intentionally stubbed until API setup");
}

export function buildAvailabilityCallPlan(random = Math.random) {
  const scriptArm = chooseScriptArm(random);
  return {
    voice: "June",
    scriptArm,
    script: SCRIPT_ARMS[scriptArm]
  };
}

export function chooseScriptArm(random = Math.random): ScriptArm {
  return random() < 0.5 ? "named" : "control";
}
