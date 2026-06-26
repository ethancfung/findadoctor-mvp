import { createClient } from "@supabase/supabase-js";
import { callLogs, clinics, doctors, userReports } from "@/lib/fakeData";
import type { CallLog, Clinic, ClinicWithDoctors, Doctor, ScriptArm, Status, StatusSource, UserReport } from "@/lib/types";

type Store = {
  clinics: Clinic[];
  doctors: Doctor[];
  callLogs: CallLog[];
  userReports: UserReport[];
  reportBuckets: Map<string, number[]>;
  trackBuckets: Map<string, number[]>;
};

const state = globalThis as typeof globalThis & {
  findADoctorStore?: Store;
};

export const db: Store = state.findADoctorStore ??= {
  clinics: structuredClone(clinics),
  doctors: structuredClone(doctors),
  callLogs: structuredClone(callLogs),
  userReports: structuredClone(userReports),
  reportBuckets: new Map(),
  trackBuckets: new Map()
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const hasSupabaseServerConfig = Boolean(supabaseUrl && (supabaseServiceKey || supabaseAnonKey));
export const usesSupabaseServiceRole = Boolean(supabaseServiceKey);

export const supabaseService = hasSupabaseServerConfig
  ? createClient(supabaseUrl!, (supabaseServiceKey ?? supabaseAnonKey)!, {
      auth: { persistSession: false }
    })
  : null;

export async function listClinicsWithDoctors(): Promise<ClinicWithDoctors[]> {
  if (!supabaseService) {
    return db.clinics.map((clinic) => ({
      ...clinic,
      doctors: db.doctors.filter((doctor) => doctor.clinicId === clinic.id)
    }));
  }

  const [{ data: clinicRows, error: clinicError }, { data: doctorRows, error: doctorError }] = await Promise.all([
    supabaseService.from("clinics").select("*"),
    supabaseService.from("doctors").select("*")
  ]);

  if (clinicError) throw clinicError;
  if (doctorError) throw doctorError;

  const mappedDoctors = (doctorRows ?? []).map(mapDoctor);
  return (clinicRows ?? []).map((clinic) => {
    const mappedClinic = mapClinic(clinic);
    return {
      ...mappedClinic,
      doctors: mappedDoctors.filter((doctor) => doctor.clinicId === mappedClinic.id)
    };
  });
}

export async function getClinicWithDoctors(id: string): Promise<ClinicWithDoctors | null> {
  if (!supabaseService) {
    const clinic = db.clinics.find((item) => item.id === id);
    if (!clinic) return null;
    return {
      ...clinic,
      doctors: db.doctors.filter((doctor) => doctor.clinicId === id)
    };
  }

  const [{ data: clinicRow, error: clinicError }, { data: doctorRows, error: doctorError }] = await Promise.all([
    supabaseService.from("clinics").select("*").eq("id", id).single(),
    supabaseService.from("doctors").select("*").eq("clinic_id", id)
  ]);

  if (clinicError) return null;
  if (doctorError) throw doctorError;

  return {
    ...mapClinic(clinicRow),
    doctors: (doctorRows ?? []).map(mapDoctor)
  };
}

export async function getClinic(id: string): Promise<Clinic | null> {
  if (!supabaseService) return db.clinics.find((item) => item.id === id) ?? null;

  const { data, error } = await supabaseService.from("clinics").select("*").eq("id", id).single();
  if (error) return null;
  return mapClinic(data);
}

export async function getUserReports(clinicId: string): Promise<UserReport[]> {
  if (!supabaseService) return db.userReports.filter((report) => report.clinicId === clinicId);

  const { data, error } = await supabaseService
    .from("user_reports")
    .select("*")
    .eq("clinic_id", clinicId)
    .order("reported_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapUserReport);
}

export async function getLatestClassifiedCall(clinicId: string): Promise<CallLog | null> {
  if (!supabaseService) {
    return (
      db.callLogs
        .filter((call) => call.clinicId === clinicId && call.classifiedStatus)
        .sort((a, b) => new Date(b.calledAt).getTime() - new Date(a.calledAt).getTime())[0] ?? null
    );
  }

  const { data, error } = await supabaseService
    .from("call_logs")
    .select("*")
    .eq("clinic_id", clinicId)
    .not("classified_status", "is", null)
    .order("called_at", { ascending: false })
    .limit(1);

  if (error) throw error;
  return data?.[0] ? mapCallLog(data[0]) : null;
}

export async function insertUserReport(report: UserReport) {
  if (!supabaseService) {
    db.userReports.push(report);
    return;
  }

  const { error } = await supabaseService.from("user_reports").insert(toUserReportRow(report));
  if (error) throw error;
}

export async function submitUserReportRpc(report: UserReport) {
  if (!supabaseService) throw new Error("Supabase is not configured");

  const { data, error } = await supabaseService.rpc("submit_user_report", {
    p_clinic_id: report.clinicId,
    p_doctor_id: report.doctorId,
    p_reported_status: report.reportedStatus,
    p_notes: report.notes ?? "",
    p_reporter_ip: report.reporterIp
  });

  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  return {
    report: {
      ...report,
      id: row?.report_id ?? report.id
    },
    clinic: mapClinic(row)
  };
}

export async function updateClinicStatus(clinicId: string, status: Status, source: StatusSource, updatedAt: string) {
  if (!supabaseService) {
    const clinic = db.clinics.find((item) => item.id === clinicId);
    if (!clinic) throw new Error("Clinic not found");
    clinic.acceptingStatus = status;
    clinic.statusSource = source;
    clinic.statusUpdatedAt = updatedAt;
    return clinic;
  }

  const { data, error } = await supabaseService
    .from("clinics")
    .update({
      accepting_status: status,
      status_source: source,
      status_updated_at: updatedAt
    })
    .eq("id", clinicId)
    .select("*")
    .single();

  if (error) throw error;
  return mapClinic(data);
}

export async function incrementClinicCounter(clinicId: string, field: "pageViews" | "callClicks") {
  if (!supabaseService) {
    const clinic = db.clinics.find((item) => item.id === clinicId);
    if (!clinic) throw new Error("Clinic not found");
    if (field === "pageViews") clinic.pageViews += 1;
    else clinic.callClicks += 1;
    return clinic;
  }

  if (!usesSupabaseServiceRole) {
    const { data, error } = await supabaseService.rpc("track_clinic_event", {
      p_clinic_id: clinicId,
      p_event: field === "pageViews" ? "page_view" : "call_click"
    });

    if (error) throw error;
    const row = Array.isArray(data) ? data[0] : data;
    return mapClinic(row);
  }

  const rowField = field === "pageViews" ? "page_views" : "call_clicks";
  const clinic = await getClinic(clinicId);
  if (!clinic) throw new Error("Clinic not found");

  const { data, error } = await supabaseService
    .from("clinics")
    .update({ [rowField]: field === "pageViews" ? clinic.pageViews + 1 : clinic.callClicks + 1 })
    .eq("id", clinicId)
    .select("*")
    .single();

  if (error) throw error;
  return mapClinic(data);
}

export async function getClinicAccuracySummary(clinicId: string) {
  if (!supabaseService) {
    const reports = db.userReports.filter((report) => report.clinicId === clinicId);
    const latestAiCall = db.callLogs
      .filter((call) => call.clinicId === clinicId && call.classifiedStatus)
      .sort((a, b) => new Date(b.calledAt).getTime() - new Date(a.calledAt).getTime())[0];

    return { reports, latestAiCall };
  }

  if (usesSupabaseServiceRole) {
    return {
      reports: await getUserReports(clinicId),
      latestAiCall: await getLatestClassifiedCall(clinicId)
    };
  }

  const { data, error } = await supabaseService.rpc("get_clinic_accuracy_summary", {
    p_clinic_id: clinicId
  });

  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  return {
    accuracyScore: row?.accuracy_score ?? null,
    totalReports: row?.total_reports ?? 0,
    lastAiCallAt: row?.last_ai_call_at ?? null
  };
}

export async function listStaleClinics(cutoffIso: string, max = 50): Promise<Clinic[]> {
  if (!supabaseService) {
    return db.clinics
      .filter((clinic) => !clinic.statusUpdatedAt || new Date(clinic.statusUpdatedAt).getTime() < new Date(cutoffIso).getTime())
      .slice(0, max);
  }

  const { data, error } = await supabaseService
    .from("clinics")
    .select("*")
    .or(`status_updated_at.is.null,status_updated_at.lt.${cutoffIso}`)
    .limit(max);

  if (error) throw error;
  return (data ?? []).map(mapClinic);
}

export async function insertCallLog(callLog: CallLog) {
  if (!supabaseService) {
    db.callLogs.push(callLog);
    return;
  }

  const { error } = await supabaseService.from("call_logs").insert(toCallLogRow(callLog));
  if (error) throw error;
}

export async function updateLatestCallLog(input: {
  clinicId: string;
  transcript: string;
  classifiedStatus: CallLog["classifiedStatus"];
  voicemail: boolean;
  outcome: CallLog["outcome"];
  scriptArm?: ScriptArm;
}) {
  if (!supabaseService) {
    const call = db.callLogs
      .filter((item) => item.clinicId === input.clinicId)
      .sort((a, b) => new Date(b.calledAt).getTime() - new Date(a.calledAt).getTime())[0];
    if (!call) return null;
    call.rawTranscript = input.transcript;
    call.classifiedStatus = input.classifiedStatus;
    call.voicemail = input.voicemail;
    call.outcome = input.outcome;
    call.scriptArm = call.scriptArm ?? input.scriptArm;
    return call;
  }

  const { data: latest, error: latestError } = await supabaseService
    .from("call_logs")
    .select("*")
    .eq("clinic_id", input.clinicId)
    .order("called_at", { ascending: false })
    .limit(1);

  if (latestError) throw latestError;
  if (!latest?.[0]) return null;

  const { data, error } = await supabaseService
    .from("call_logs")
    .update({
      raw_transcript: input.transcript,
      classified_status: input.classifiedStatus,
      voicemail: input.voicemail,
      outcome: input.outcome,
      script_arm: latest[0].script_arm ?? input.scriptArm
    })
    .eq("id", latest[0].id)
    .select("*")
    .single();

  if (error) throw error;
  return mapCallLog(data);
}

export async function listCallLogs(): Promise<CallLog[]> {
  if (!supabaseService) return db.callLogs;

  const { data, error } = await supabaseService.from("call_logs").select("*");
  if (error) throw error;
  return (data ?? []).map(mapCallLog);
}

function mapClinic(row: Record<string, any>): Clinic {
  return {
    id: row.id,
    name: row.name,
    address: row.address ?? "",
    city: row.city ?? "",
    postalCode: row.postal_code ?? "",
    lat: Number(row.lat),
    lng: Number(row.lng),
    phone: row.phone ?? "",
    languages: row.languages ?? [],
    acceptingStatus: row.accepting_status,
    statusUpdatedAt: row.status_updated_at ?? new Date().toISOString(),
    statusSource: row.status_source ?? "ai_call",
    hours: row.hours ?? {},
    pageViews: row.page_views ?? 0,
    callClicks: row.call_clicks ?? 0,
    createdAt: row.created_at ?? new Date().toISOString()
  };
}

function mapDoctor(row: Record<string, any>): Doctor {
  return {
    id: row.id,
    clinicId: row.clinic_id,
    name: row.name ?? "",
    specialty: row.specialty ?? "",
    languages: row.languages ?? [],
    acceptingNewPatients: Boolean(row.accepting_new_patients),
    cpsoNumber: row.cpso_number ?? "",
    gender: row.gender ?? "unknown",
    createdAt: row.created_at ?? new Date().toISOString()
  };
}

function mapUserReport(row: Record<string, any>): UserReport {
  const reportedStatus = row.reported_status ?? (row.was_accepted ? "accepting" : "not_accepting");
  return {
    id: row.id,
    clinicId: row.clinic_id,
    doctorId: row.doctor_id,
    wasAccepted: row.was_accepted,
    reportedStatus,
    reportedAt: row.reported_at ?? new Date().toISOString(),
    notes: row.notes ?? "",
    reporterIp: row.reporter_ip ?? ""
  };
}

function mapCallLog(row: Record<string, any>): CallLog {
  return {
    id: row.id,
    clinicId: row.clinic_id,
    calledAt: row.called_at ?? new Date().toISOString(),
    outcome: row.outcome ?? "pending",
    rawTranscript: row.raw_transcript ?? undefined,
    classifiedStatus: row.classified_status ?? undefined,
    voicemail: Boolean(row.voicemail),
    scriptArm: row.script_arm ?? undefined
  };
}

function toUserReportRow(report: UserReport) {
  return {
    id: report.id,
    clinic_id: report.clinicId,
    doctor_id: report.doctorId,
    was_accepted: report.wasAccepted,
    reported_status: report.reportedStatus,
    reported_at: report.reportedAt,
    notes: report.notes,
    reporter_ip: report.reporterIp
  };
}

function toCallLogRow(callLog: CallLog) {
  return {
    id: callLog.id,
    clinic_id: callLog.clinicId,
    called_at: callLog.calledAt,
    outcome: callLog.outcome,
    raw_transcript: callLog.rawTranscript,
    classified_status: callLog.classifiedStatus,
    voicemail: callLog.voicemail,
    script_arm: callLog.scriptArm
  };
}

export function getClinicWithDoctorsSync(id: string) {
  const clinic = db.clinics.find((item) => item.id === id);
  if (!clinic) return null;
  return {
    ...clinic,
    doctors: db.doctors.filter((doctor) => doctor.clinicId === id)
  };
}
