import type { Hours } from "@/lib/types";

const days = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;

export function isOpenNow(hours: Hours, date = new Date()) {
  const day = days[date.getDay()];
  const today = hours[day];
  if (!today) return false;

  const minutes = date.getHours() * 60 + date.getMinutes();
  return minutes >= toMinutes(today.open) && minutes <= toMinutes(today.close);
}

function toMinutes(value: string) {
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + minute;
}
