import { NextResponse } from "next/server";
import { z } from "zod";
import { handleCallWebhook } from "@/services/calls";

const bodySchema = z.object({
  clinic_id: z.string().optional(),
  clinicId: z.string().optional(),
  transcript: z.string().default(""),
  outcome: z.string().optional(),
  voicemail: z.boolean().optional(),
  metadata: z.object({
    clinic_id: z.string().optional(),
    script_arm: z.enum(["named", "control"]).optional()
  }).optional(),
  script_arm: z.enum(["named", "control"]).optional()
});

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid webhook" }, { status: 400 });
  }

  const clinicId = parsed.data.clinicId ?? parsed.data.clinic_id ?? parsed.data.metadata?.clinic_id;
  if (!clinicId) {
    return NextResponse.json({ error: "Missing clinic id" }, { status: 400 });
  }

  const result = await handleCallWebhook({
    clinicId,
    transcript: parsed.data.transcript,
    outcome: parsed.data.outcome,
    voicemail: parsed.data.voicemail,
    scriptArm: parsed.data.script_arm ?? parsed.data.metadata?.script_arm
  });

  return NextResponse.json({ ok: true, classifiedStatus: result.classifiedStatus });
}
