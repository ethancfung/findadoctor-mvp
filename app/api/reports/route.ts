import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { track } from "@/adapters/analytics";
import { submitReport } from "@/services/reports";

const bodySchema = z.object({
  clinicId: z.string().min(1),
  doctorId: z.string().nullish(),
  reportedStatus: z.enum(["accepting", "waitlist", "not_accepting"]),
  notes: z.string().max(1000).optional()
});

export async function POST(request: NextRequest) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid report" }, { status: 400 });
  }

  try {
    const result = await submitReport({
      ...parsed.data,
      reporterIp: request.headers.get("x-forwarded-for")?.split(",")[0] ?? "local"
    });
    track("update_submitted", {
      clinic_id: parsed.data.clinicId,
      was_accepted: result.report.wasAccepted
    });
    return NextResponse.json({ ok: true, clinic: result.clinic });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to submit report" }, { status: 429 });
  }
}
