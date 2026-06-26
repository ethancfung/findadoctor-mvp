import { NextResponse } from "next/server";
import { getClinicWithDoctors } from "@/adapters/db";
import { getClinicAccuracy } from "@/services/accuracy";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const clinic = await getClinicWithDoctors(id);
  if (!clinic) {
    return NextResponse.json({ error: "Clinic not found" }, { status: 404 });
  }

  return NextResponse.json({ clinic, accuracy: await getClinicAccuracy(id) });
}
