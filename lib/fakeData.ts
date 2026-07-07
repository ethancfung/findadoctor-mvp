import type { CallLog, Clinic, Doctor, Hours, UserReport } from "@/lib/types";

const weekdayHours: Hours = {
  mon: { open: "09:00", close: "17:00" },
  tue: { open: "09:00", close: "17:00" },
  wed: { open: "09:00", close: "19:00" },
  thu: { open: "09:00", close: "17:00" },
  fri: { open: "09:00", close: "16:00" },
  sat: { open: "10:00", close: "14:00" },
  sun: null
};

const compactHours: Hours = {
  mon: { open: "08:30", close: "16:30" },
  tue: { open: "08:30", close: "16:30" },
  wed: { open: "08:30", close: "16:30" },
  thu: { open: "10:00", close: "18:00" },
  fri: { open: "08:30", close: "15:00" },
  sat: null,
  sun: null
};

const createdAt = "2026-06-01T13:00:00.000Z";

export const clinics: Clinic[] = [
  {
    id: "clinic-yonge-sheppard",
    name: "Yonge Sheppard Family Practice",
    address: "4841 Yonge St",
    city: "North York",
    postalCode: "M2N 5X2",
    lat: 43.7626,
    lng: -79.4111,
    phone: "+14165550112",
    languages: ["English", "Farsi", "Korean"],
    acceptingStatus: "accepting",
    statusUpdatedAt: "2026-06-22T14:30:00.000Z",
    statusSource: "ai_call",
    lastCallAttemptAt: "2026-06-22T14:30:00.000Z",
    consecutiveNoAnswers: 0,
    hours: weekdayHours,
    pageViews: 124,
    callClicks: 18,
    createdAt
  },
  {
    id: "clinic-bayview-wellness",
    name: "Bayview Wellness Medical Centre",
    address: "2901 Bayview Ave",
    city: "North York",
    postalCode: "M2K 1E6",
    lat: 43.7699,
    lng: -79.3853,
    phone: "+14165550146",
    languages: ["English", "Mandarin", "Cantonese"],
    acceptingStatus: "waitlist",
    statusUpdatedAt: "2026-06-20T16:10:00.000Z",
    statusSource: "user_report",
    lastCallAttemptAt: "2026-06-20T16:10:00.000Z",
    consecutiveNoAnswers: 0,
    hours: compactHours,
    pageViews: 98,
    callClicks: 12,
    createdAt
  },
  {
    id: "clinic-don-mills",
    name: "Don Mills Family Health Clinic",
    address: "939 Lawrence Ave E",
    city: "North York",
    postalCode: "M3C 1P8",
    lat: 43.7365,
    lng: -79.3453,
    phone: "+14165550178",
    languages: ["English", "Arabic", "Urdu"],
    acceptingStatus: "not_accepting",
    statusUpdatedAt: "2026-06-18T15:00:00.000Z",
    statusSource: "ai_call",
    lastCallAttemptAt: "2026-06-18T15:00:00.000Z",
    consecutiveNoAnswers: 0,
    hours: weekdayHours,
    pageViews: 77,
    callClicks: 4,
    createdAt
  },
  {
    id: "clinic-finch-keele",
    name: "Finch Keele Medical Associates",
    address: "1275 Finch Ave W",
    city: "North York",
    postalCode: "M3J 2G5",
    lat: 43.7656,
    lng: -79.4881,
    phone: "+14165550201",
    languages: ["English", "Spanish", "Tagalog"],
    acceptingStatus: "accepting",
    statusUpdatedAt: "2026-06-23T13:45:00.000Z",
    statusSource: "self_reported",
    lastCallAttemptAt: "2026-06-23T13:45:00.000Z",
    consecutiveNoAnswers: 0,
    hours: compactHours,
    pageViews: 141,
    callClicks: 21,
    createdAt
  },
  {
    id: "clinic-victoria-park",
    name: "Victoria Park Community Clinic",
    address: "2550 Victoria Park Ave",
    city: "North York",
    postalCode: "M2J 5A9",
    lat: 43.7742,
    lng: -79.3227,
    phone: "+14165550229",
    languages: ["English", "Tamil", "Hindi"],
    acceptingStatus: "waitlist",
    statusUpdatedAt: "2026-06-19T12:15:00.000Z",
    statusSource: "ai_call",
    lastCallAttemptAt: "2026-06-19T12:15:00.000Z",
    consecutiveNoAnswers: 0,
    hours: weekdayHours,
    pageViews: 64,
    callClicks: 7,
    createdAt
  },
  {
    id: "clinic-bathurst-family",
    name: "Bathurst Family Medicine",
    address: "4915 Bathurst St",
    city: "North York",
    postalCode: "M2R 1X9",
    lat: 43.7758,
    lng: -79.4438,
    phone: "+14165550266",
    languages: ["English", "Russian", "Hebrew"],
    acceptingStatus: "not_accepting",
    statusUpdatedAt: "2026-06-16T18:00:00.000Z",
    statusSource: "ai_call",
    lastCallAttemptAt: "2026-06-16T18:00:00.000Z",
    consecutiveNoAnswers: 1,
    hours: compactHours,
    pageViews: 52,
    callClicks: 3,
    createdAt
  }
];

export const doctors: Doctor[] = [
  { id: "doc-chen", clinicId: "clinic-yonge-sheppard", name: "Dr. Mei Chen", specialty: "Family Medicine", languages: ["English", "Mandarin"], acceptingNewPatients: true, cpsoNumber: "123456", gender: "female", createdAt },
  { id: "doc-kim", clinicId: "clinic-yonge-sheppard", name: "Dr. Daniel Kim", specialty: "Family Medicine", languages: ["English", "Korean"], acceptingNewPatients: true, cpsoNumber: "223456", gender: "male", createdAt },
  { id: "doc-wong", clinicId: "clinic-bayview-wellness", name: "Dr. Alicia Wong", specialty: "Family Medicine", languages: ["English", "Cantonese"], acceptingNewPatients: false, cpsoNumber: "323456", gender: "female", createdAt },
  { id: "doc-hassan", clinicId: "clinic-don-mills", name: "Dr. Samir Hassan", specialty: "Family Medicine", languages: ["English", "Arabic"], acceptingNewPatients: false, cpsoNumber: "423456", gender: "male", createdAt },
  { id: "doc-reyes", clinicId: "clinic-finch-keele", name: "Dr. Maria Reyes", specialty: "Family Medicine", languages: ["English", "Tagalog", "Spanish"], acceptingNewPatients: true, cpsoNumber: "523456", gender: "female", createdAt },
  { id: "doc-rao", clinicId: "clinic-victoria-park", name: "Dr. Priya Rao", specialty: "Family Medicine", languages: ["English", "Hindi", "Tamil"], acceptingNewPatients: false, cpsoNumber: "623456", gender: "female", createdAt },
  { id: "doc-levin", clinicId: "clinic-bathurst-family", name: "Dr. Noah Levin", specialty: "Family Medicine", languages: ["English", "Hebrew"], acceptingNewPatients: false, cpsoNumber: "723456", gender: "male", createdAt }
];

export const callLogs: CallLog[] = [
  { id: "call-1", clinicId: "clinic-yonge-sheppard", providerCallId: "stub-call-1", calledAt: "2026-06-22T14:30:00.000Z", outcome: "answered_classified", rawTranscript: "Perfect, so you are taking new patients - thanks so much!", classifiedStatus: "accepting", voicemail: false, scriptArm: "named_full", ivrEncountered: false, recordingUrl: null },
  { id: "call-2", clinicId: "clinic-bayview-wellness", providerCallId: "stub-call-2", calledAt: "2026-06-20T16:10:00.000Z", outcome: "answered_classified", rawTranscript: "Okay, so there's a waitlist - good to know, thank you!", classifiedStatus: "waitlist", voicemail: false, scriptArm: "named_soft", ivrEncountered: false, recordingUrl: null },
  { id: "call-3", clinicId: "clinic-don-mills", providerCallId: "stub-call-3", calledAt: "2026-06-18T15:00:00.000Z", outcome: "answered_classified", rawTranscript: "Got it, not taking new patients right now - thanks anyway!", classifiedStatus: "not_accepting", voicemail: false, scriptArm: "named_full", ivrEncountered: false, recordingUrl: null }
];

export const userReports: UserReport[] = [
  { id: "report-1", clinicId: "clinic-yonge-sheppard", doctorId: "doc-chen", wasAccepted: true, reportedStatus: "accepting", reportedAt: "2026-06-22T18:00:00.000Z", notes: "Booked intake for next week.", reporterIp: "127.0.0.1" },
  { id: "report-2", clinicId: "clinic-bayview-wellness", doctorId: "doc-wong", wasAccepted: true, reportedStatus: "waitlist", reportedAt: "2026-06-21T11:00:00.000Z", notes: "Added to waitlist.", reporterIp: "127.0.0.2" },
  { id: "report-3", clinicId: "clinic-don-mills", doctorId: "doc-hassan", wasAccepted: false, reportedStatus: "not_accepting", reportedAt: "2026-06-20T09:00:00.000Z", notes: "Reception said full.", reporterIp: "127.0.0.3" }
];
