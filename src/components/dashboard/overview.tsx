"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft, ArrowRight, CalendarDays, Check, Clock3, MessageCircle, MousePointer2,
  UsersRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { time12 } from "@/lib/utils/format";
import type { Appointment, Message } from "@/types/appointment";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function dateInZone(value: string, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date(value));
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function dateKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function dateLabel(value: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" })
    .format(new Date(`${value}T12:00:00Z`));
}

function TrendChart({ appointments, today, timeZone }: { appointments: Appointment[]; today: string; timeZone: string }) {
  const days = useMemo(() => {
    const todayDate = new Date(`${today}T12:00:00Z`);
    const dates = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(todayDate);
      date.setUTCDate(date.getUTCDate() - (6 - index));
      return date.toISOString().slice(0, 10);
    });
    const counts = new Map(dates.map((date) => [date, 0]));
    for (const appointment of appointments) {
      const created = dateInZone(appointment.createdAt, timeZone);
      if (counts.has(created)) counts.set(created, (counts.get(created) ?? 0) + 1);
    }
    return dates.map((date) => ({ date, count: counts.get(date) ?? 0 }));
  }, [appointments, timeZone, today]);

  const max = Math.max(4, ...days.map((day) => day.count));
  const points = days.map((day, index) => ({
    ...day,
    x: 26 + index * (368 / (days.length - 1)),
    y: 132 - (day.count / max) * 100,
  }));
  const line = points.map((point) => `${point.x},${point.y}`).join(" ");
  const area = `26,132 ${line} 394,132`;
  const total = days.reduce((sum, day) => sum + day.count, 0);

  return (
    <Card className="h-full overflow-hidden border-0 shadow-none">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Appointment activity</p>
          <h2 className="mt-1 text-xl font-semibold">Request trend</h2>
          <p className="mt-1 text-sm text-muted-foreground">New requests over the last seven days</p>
        </div>
        <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">7 days</span>
      </div>
      <div className="mt-6">
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-semibold tabular-nums">{total}</span>
          <span className="text-sm text-muted-foreground">requests received</span>
        </div>
        <svg className="mt-3 h-44 w-full overflow-visible" viewBox="0 0 420 150" preserveAspectRatio="none" role="img" aria-label="Appointment requests created each day over the last seven days">
          <defs>
            <linearGradient id="appointment-trend-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--brand)" stopOpacity=".22" />
              <stop offset="100%" stopColor="var(--brand)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[32, 82, 132].map((y) => <line key={y} x1="24" x2="396" y1={y} y2={y} stroke="var(--line)" strokeDasharray="4 5" />)}
          <polygon points={area} fill="url(#appointment-trend-fill)" />
          <polyline points={line} fill="none" stroke="var(--brand)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          {points.map((point) => (
            <circle key={point.date} cx={point.x} cy={point.y} r="4" fill="var(--surface)" stroke="var(--brand)" strokeWidth="2">
              <title>{`${dateLabel(point.date, { weekday: "long" })}: ${point.count} requests`}</title>
            </circle>
          ))}
        </svg>
        <div className="mt-1 grid grid-cols-7 text-center text-xs text-muted-foreground">
          {days.map(({ date }) => <span key={date}>{dateLabel(date, { weekday: "short" })}</span>)}
        </div>
      </div>
      <div className="mt-5 flex items-center gap-2 border-t border-line pt-4 text-xs text-muted-foreground">
        <span className="size-2 rounded-full bg-brand" aria-hidden />
        Requests are grouped by the day they were submitted
      </div>
    </Card>
  );
}

function AppointmentCalendar({
  appointments, today, onViewAppointments,
}: { appointments: Appointment[]; today: string; onViewAppointments: () => void }) {
  const todayParts = today.split("-").map(Number);
  const [month, setMonth] = useState({ year: todayParts[0], month: todayParts[1] - 1 });
  const [selectedDate, setSelectedDate] = useState(today);
  const daysInMonth = new Date(month.year, month.month + 1, 0).getDate();
  const firstWeekday = new Date(month.year, month.month, 1).getDay();
  const monthLabel = dateLabel(dateKey(month.year, month.month, 1), { month: "long", year: "numeric" });
  const byDate = useMemo(() => {
    const grouped = new Map<string, Appointment[]>();
    for (const appointment of appointments) {
      const day = grouped.get(appointment.date) ?? [];
      day.push(appointment);
      grouped.set(appointment.date, day);
    }
    for (const day of grouped.values()) day.sort((a, b) => a.time.localeCompare(b.time));
    return grouped;
  }, [appointments]);
  const selectedAppointments = byDate.get(selectedDate) ?? [];

  function shiftMonth(amount: number) {
    const next = new Date(month.year, month.month + amount, 1);
    const nextMonth = { year: next.getFullYear(), month: next.getMonth() };
    setMonth(nextMonth);
    setSelectedDate(dateKey(nextMonth.year, nextMonth.month, 1));
  }

  return (
    <Card className="h-full border-0 shadow-none">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Your schedule</p>
          <h2 className="mt-1 text-xl font-semibold">Calendar</h2>
        </div>
        <span className="rounded-xl bg-brand-soft p-2.5 text-brand"><CalendarDays className="size-5" aria-hidden /></span>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <p className="font-semibold">{monthLabel}</p>
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Previous month" onClick={() => shiftMonth(-1)} className="rounded-lg p-2 text-muted-foreground hover:bg-brand-soft hover:text-brand">
            <ArrowLeft className="size-4" aria-hidden />
          </button>
          <button type="button" aria-label="Next month" onClick={() => shiftMonth(1)} className="rounded-lg p-2 text-muted-foreground hover:bg-brand-soft hover:text-brand">
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-7 text-center text-xs font-medium text-muted-foreground">
        {WEEKDAYS.map((day) => <span key={day} className="py-2">{day}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center">
        {Array.from({ length: firstWeekday }, (_, index) => <span key={`empty-${index}`} aria-hidden />)}
        {Array.from({ length: daysInMonth }, (_, index) => {
          const day = index + 1;
          const key = dateKey(month.year, month.month, day);
          const count = byDate.get(key)?.length ?? 0;
          const isSelected = key === selectedDate;
          const isToday = key === today;
          return (
            <button
              key={key}
              type="button"
              aria-label={`${dateLabel(key, { month: "long", day: "numeric" })}${count ? `, ${count} appointments` : ""}`}
              aria-pressed={isSelected}
              onClick={() => setSelectedDate(key)}
              className={`relative mx-auto flex size-9 flex-col items-center justify-center rounded-full text-sm transition ${
                isSelected ? "bg-brand font-semibold text-brand-fg shadow-sm" :
                  isToday ? "font-semibold text-brand ring-1 ring-brand/40" :
                    "text-ink hover:bg-brand-soft"
              }`}
            >
              {day}
              {count > 0 && <span className={`absolute bottom-1 size-1 rounded-full ${isSelected ? "bg-white" : "bg-brand"}`} aria-hidden />}
            </button>
          );
        })}
      </div>

      <div className="mt-4 border-t border-line pt-4">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-sm font-semibold">{dateLabel(selectedDate, { weekday: "long", month: "short", day: "numeric" })}</p>
          <span className="text-xs text-muted-foreground">{selectedAppointments.length} {selectedAppointments.length === 1 ? "appointment" : "appointments"}</span>
        </div>
        {selectedAppointments.length ? (
          <ul className="mt-3 max-h-44 space-y-2 overflow-y-auto">
            {selectedAppointments.map((appointment) => (
              <li key={appointment.id} className="flex items-center gap-3 rounded-xl bg-page px-3 py-2.5">
                <span className="text-xs font-semibold tabular-nums text-brand">{time12(appointment.time)}</span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{appointment.patientName}</span>
                <span className={`size-2 shrink-0 rounded-full ${appointment.status === "confirmed" ? "bg-green-500" : appointment.status === "pending" ? "bg-lime-500" : "bg-green-200"}`} title={appointment.status} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 rounded-xl bg-page px-3 py-3 text-sm text-muted-foreground">No appointments on this day.</p>
        )}
      </div>
      <div className="mt-4 flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-brand" />Appointment booked</span>
        <button type="button" onClick={onViewAppointments} className="font-semibold text-brand hover:underline">Manage all</button>
      </div>
    </Card>
  );
}

export function Overview({
  appointments, messages, events, today, timeZone, onViewAppointments,
}: {
  appointments: Appointment[];
  messages: Message[];
  events: Record<string, number>;
  today: string;
  timeZone: string;
  onViewAppointments: () => void;
}) {
  const count = (status: Appointment["status"]) => appointments.filter((appointment) => appointment.status === status).length;
  const views = events.page_view ?? 0;
  const bookings = events.booking_submit ?? 0;
  const funnel = [
    ["Page views", views],
    ["Book button clicks", events.book_click ?? 0],
    ["Call clicks", events.call_click ?? 0],
    ["WhatsApp clicks", events.whatsapp_click ?? 0],
    ["Contact form sends", events.contact_submit ?? 0],
    ["Booking requests", bookings],
  ] as const;
  const max = Math.max(1, ...funnel.map(([, value]) => value));
  const stats = [
    { label: "Total appointments", value: appointments.length, Icon: UsersRound, tint: "bg-brand-soft text-brand" },
    { label: "Awaiting confirmation", value: count("pending"), Icon: Clock3, tint: "bg-lime-50 text-lime-800" },
    { label: "Confirmed", value: count("confirmed"), Icon: Check, tint: "bg-green-50 text-green-700" },
    { label: "Messages", value: messages.length, Icon: MessageCircle, tint: "bg-green-50 text-green-700" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, Icon, tint }) => (
          <Card key={label} className="flex items-center gap-4 border-0 shadow-sm">
            <span className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ${tint}`}>
              <Icon className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm text-muted-foreground">{label}</p>
              <p className="mt-0.5 text-2xl font-semibold tabular-nums">{value}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.25fr_0.9fr]">
        <TrendChart appointments={appointments} today={today} timeZone={timeZone} />
        <AppointmentCalendar appointments={appointments} today={today} onViewAppointments={onViewAppointments} />
      </div>

      <Card className="border-0 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Practice performance</p>
            <h2 className="mt-1 text-xl font-semibold">Booking funnel</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {views ? `${((bookings / views) * 100).toFixed(1)}% of page views became booking requests.` : "Engagement metrics will appear as visitors interact with your site."}
            </p>
          </div>
          <span className="rounded-xl bg-brand-soft p-2.5 text-brand"><MousePointer2 className="size-5" aria-hidden /></span>
        </div>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {funnel.map(([label, value]) => (
            <li key={label} className="rounded-xl bg-page p-3.5">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-muted-foreground">{label}</span><strong className="tabular-nums">{value}</strong>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-brand-soft">
                <span className="block h-full rounded-full bg-brand transition-all" style={{ width: `${(value / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </Card>
      <div className="flex justify-end">
        <Button variant="outline" onClick={onViewAppointments}>Open appointment management <ArrowRight aria-hidden /></Button>
      </div>
    </div>
  );
}
