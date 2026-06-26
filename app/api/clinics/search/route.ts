import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { track } from "@/adapters/analytics";
import { searchClinics } from "@/services/clinicSearch";

const querySchema = z.object({
  lat: z.coerce.number(),
  lng: z.coerce.number(),
  radius: z.coerce.number().min(500).max(50000).default(5000),
  status: z.enum(["accepting", "waitlist", "not_accepting"]).optional(),
  language: z.string().optional(),
  femaleDoctor: z.coerce.boolean().optional()
});

export async function GET(request: NextRequest) {
  const parsed = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid search parameters" }, { status: 400 });
  }

  const clinics = await searchClinics(parsed.data);
  track("search_performed", {
    location: request.nextUrl.searchParams.get("location"),
    radius: parsed.data.radius,
    filters: parsed.data
  });

  return NextResponse.json({ clinics });
}
