import type { Practitioner } from "@/types/doctor";

export const BOOKING_DAYS = 30;

/** Current date and time as seen in the practice's timezone. */
export function zonedNow(timezone: string, now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(now).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}
export function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const toTime = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/** Bookable start times for a date, excluding past and taken ones. */
export function openSlots(p: Practitioner, date: string, taken: string[], timezone: string, now = new Date()) {
  const today = zonedNow(timezone, now);
  if (date < today.date || date > addDays(today.date, BOOKING_DAYS)) return [];
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  const out = new Set<string>();
  for (const w of p.availability.filter((a) => a.day === day))
    for (let m = toMin(w.start); m + p.slotMinutes <= toMin(w.end); m += p.slotMinutes) out.add(toTime(m));
  return [...out].sort().filter((t) => !taken.includes(t) && (date > today.date || t > today.time));
}
