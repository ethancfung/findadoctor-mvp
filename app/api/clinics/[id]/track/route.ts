import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { trackClinicEvent } from "@/services/tracking";

const bodySchema = z.object({
  event: z.enum(["page_view", "call_click"])
});

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  }

  const { id } = await params;
  try {
    const clinic = await trackClinicEvent(
      id,
      parsed.data.event,
      request.headers.get("x-forwarded-for")?.split(",")[0] ?? "local"
    );
    return NextResponse.json({ ok: true, pageViews: clinic.pageViews, callClicks: clinic.callClicks });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to track event" }, { status: 429 });
  }
}
