import { NextResponse } from "next/server";
import { queueStaleClinicCalls } from "@/services/calls";

export async function GET() {
  const queued = await queueStaleClinicCalls();
  return NextResponse.json({
    ok: true,
    mode: process.env.BLAND_AI_API_KEY ? "provider-configured-but-stubbed" : "stub",
    queued
  });
}
