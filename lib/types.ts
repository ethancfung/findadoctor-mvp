export type Status = "accepting" | "waitlist" | "not_accepting";
export type ClassifiedStatus = Status | "no_answer";
export type StatusSource = "ai_call" | "user_report" | "self_reported";
export type ScriptArm = "named" | "control";

export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export type Hours = Record<DayKey, { open: string; close: string } | null>;

export type Doctor = {
  id: string;
  clinicId: string;
  name: string;
  specialty: string;
  languages: string[];
  acceptingNewPatients: boolean;
  cpsoNumber: string;
  gender?: "female" | "male" | "unknown";
  createdAt: string;
};

export type Clinic = {
  id: string;
  name: string;
  address: string;
  city: string;
  postalCode: string;
  lat: number;
  lng: number;
  phone: string;
  languages: string[];
  acceptingStatus: Status;
  statusUpdatedAt: string;
  statusSource: StatusSource;
  hours: Hours;
  pageViews: number;
  callClicks: number;
  createdAt: string;
};

export type ClinicWithDoctors = Clinic & {
  doctors: Doctor[];
  distanceMeters?: number;
};

export type CallLog = {
  id: string;
  clinicId: string;
  calledAt: string;
  outcome: "pending" | "completed" | "answered_classified" | "no_answer" | "failed" | "webhook";
  rawTranscript?: string;
  classifiedStatus?: ClassifiedStatus;
  voicemail: boolean;
  scriptArm?: ScriptArm;
};

export type UserReport = {
  id: string;
  clinicId: string;
  doctorId?: string | null;
  wasAccepted: boolean | null;
  reportedStatus: Status;
  reportedAt: string;
  notes?: string;
  reporterIp: string;
};

export type SearchFilters = {
  lat: number;
  lng: number;
  radius?: number;
  status?: Status;
  language?: string;
  femaleDoctor?: boolean;
};
