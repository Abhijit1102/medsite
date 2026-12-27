import type { AvailabilityWindow } from "@/types/doctor";

export const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function money(amount: number, currency: string) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
}
export function time12(t: string) {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}
export function weeklyHours(windows: AvailabilityWindow[]) {
  return [1, 2, 3, 4, 5, 6, 0].map((day) => ({
    day: DAY_NAMES[day],
    hours: windows.filter((w) => w.day === day).sort((a, b) => a.start.localeCompare(b.start))
      .map((w) => `${time12(w.start)} – ${time12(w.end)}`).join(", ") || "Closed",
  }));
}
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
export const waHref = (phone: string, text: string) => `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
