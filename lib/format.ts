import type { Status } from "@/lib/types";

export function statusLabel(status: Status) {
  return {
    accepting: "Accepting",
    waitlist: "Waitlist",
    not_accepting: "Not accepting"
  }[status];
}

export function statusClass(status: Status) {
  return {
    accepting: "bg-emerald-100 text-emerald-800 ring-emerald-200",
    waitlist: "bg-amber-100 text-amber-900 ring-amber-200",
    not_accepting: "bg-rose-100 text-rose-800 ring-rose-200"
  }[status];
}

export function formatDistance(meters?: number) {
  if (meters == null) return "";
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

export function freshness(dateIso: string) {
  const days = Math.max(0, Math.floor((Date.now() - new Date(dateIso).getTime()) / 86400000));
  if (days === 0) return "Verified today";
  if (days === 1) return "Verified yesterday";
  return `Verified ${days} days ago`;
}
