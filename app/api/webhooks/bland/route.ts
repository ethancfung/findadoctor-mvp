import { NextResponse } from "next/server";
import { z } from "zod";
import { handleCallWebhook } from "@/services/calls";

const bodySchema = z.object({
  provider_call_id: z.string().optional(),
  call_id: z.string().optional(),
  id: z.string().optional(),
  transcript: z.string().default(""),
  outcome: z.string().optional(),
  voicemail: z.boolean().optional(),
  no_answer: z.boolean().optional(),
  ivr_encountered: z.boolean().optional(),
  recording_url: z.string().optional(),
  recordingUrl: z.string().optional(),
  metadata: z
    .object({
      provider_call_id: z.string().optional(),
      script_arm: z.enum(["named_full", "named_soft"]).optional()
    })
    .optional(),
  script_arm: z.enum(["named_full", "named_soft"]).optional()
});

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid webhook" }, { status: 400 });
  }

  const providerCallId = parsed.data.provider_call_id ?? parsed.data.call_id ?? parsed.data.id ?? parsed.data.metadata?.provider_call_id;
  if (!providerCallId) {
    return NextResponse.json({ error: "Missing provider call id" }, { status: 400 });
  }

  const result = await handleCallWebhook({
    providerCallId,
    transcript: parsed.data.transcript,
    outcome: parsed.data.outcome,
    voicemail: parsed.data.voicemail,
    noAnswer: parsed.data.no_answer,
    ivrEncountered: parsed.data.ivr_encountered,
    recordingUrl: parsed.data.recording_url ?? parsed.data.recordingUrl,
    scriptArm: parsed.data.script_arm ?? parsed.data.metadata?.script_arm
  });

  return NextResponse.json({ ok: true, classifiedStatus: result.classifiedStatus });
}
