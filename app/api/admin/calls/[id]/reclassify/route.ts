import { NextResponse } from "next/server";
import { getCallLog, updateCallLogClassification } from "@/adapters/db";
import { classifyTranscript } from "@/services/classification";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const call = await getCallLog(id);
  if (!call) {
    return NextResponse.json({ error: "Call log not found" }, { status: 404 });
  }

  const classifiedStatus = await classifyTranscript({
    transcript: call.rawTranscript ?? "",
    voicemail: call.voicemail,
    noAnswer: call.outcome === "no_answer" || call.outcome === "ivr_dead_end"
  });
  const outcome = classifiedStatus === "no_answer" ? call.outcome === "ivr_dead_end" ? "ivr_dead_end" : "no_answer" : "answered_classified";
  await updateCallLogClassification(id, classifiedStatus, outcome);

  return NextResponse.redirect(new URL("/admin/calls", request.url));
}
