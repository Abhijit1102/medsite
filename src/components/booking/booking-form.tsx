"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, CalendarCheck, CheckCircle2, ChevronLeft, ChevronRight, Clock3, Loader2, ShieldCheck, Video } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { addDays, BOOKING_DAYS, zonedNow } from "@/lib/booking/slots";
import { cn } from "@/lib/utils/cn";
import { DAY_NAMES, money, time12 } from "@/lib/utils/format";
import { bookingSchema, type BookingInput } from "@/lib/validation/schemas";
import type { Practitioner } from "@/types/doctor";

type Person = Pick<Practitioner, "id" | "name" | "specialty" | "consultationTypes" | "availability" | "slotMinutes">;
interface Confirmation { reference: string; status: string; date: string; time: string }
const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const toTime = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
/** "America/New_York" -> "New York (EST)". Falls back to raw name. */
function tzLabel(tz: string) {
  try {
    const abbr = new Intl.DateTimeFormat("en", { timeZone: tz, timeZoneName: "short" }).formatToParts(new Date()).find((p) => p.type === "timeZoneName")?.value;
    const city = tz.split("/").pop()?.replace(/_/g, " ");
    return abbr && city ? `${city} (${abbr})` : tz;
  } catch { return tz; }
}

/** First date from today on which this person has any working hours. */
function firstWorkingDate(p: Person, today: string) {
  for (let i = 0; i <= BOOKING_DAYS; i++) {
    const d = addDays(today, i);
    if (p.availability.some((a) => a.day === new Date(`${d}T00:00:00Z`).getUTCDay())) return d;
  }
  return today;
}

function StepHeading({ number, title, description }: { number: number; title: string; description: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-line bg-brand-soft text-xs font-semibold text-brand" aria-hidden>
        {number}
      </span>
      <div>
        <h3 className="text-base font-semibold">{title}</h3>
        <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

export function BookingForm({ siteKey, practitioners, currency, timezone, withIntake, initialPractitionerId }: { siteKey: string; practitioners: Person[]; currency: string; timezone: string; withIntake: boolean; initialPractitionerId?: string }) {
  const [slots, setSlots] = useState<string[] | null>(null);
  const [slotError, setSlotError] = useState("");
  const [serverError, setServerError] = useState("");
  const [done, setDone] = useState<Confirmation | null>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const today = zonedNow(timezone).date;
  const lastBookableDate = addDays(today, BOOKING_DAYS);
  const [calendarMonth, setCalendarMonth] = useState(today.slice(0, 7));
  const first = practitioners.find((p) => p.id === initialPractitionerId) ?? practitioners[0];
  const form = useForm<BookingInput>({
    resolver: zodResolver(bookingSchema),
    mode: "onBlur",
    shouldFocusError: true,
    defaultValues: { siteSlug: siteKey, practitionerId: first.id, consultationType: first.consultationTypes[0].id, date: "", time: "", patientName: "", phone: "", email: "", reason: "" },
  });
  const { register, handleSubmit, setValue, control, reset, formState: { errors, isSubmitting } } = form;
  const [practitionerId, date, time, consultationType] = useWatch({ control, name: ["practitionerId", "date", "time", "consultationType"] });
  const person = practitioners.find((p) => p.id === practitionerId) ?? first;
  const type = person.consultationTypes.find((c) => c.id === consultationType) ?? person.consultationTypes[0];
  const modes = [...new Set(person.consultationTypes.map((c) => c.mode))];
  const setMode = (m: "in-person" | "video") => setValue("consultationType", person.consultationTypes.find((c) => c.mode === m)!.id);

  // Set the default date after mount so server and client render the same markup.
  useEffect(() => { if (!date) setValue("date", firstWorkingDate(person, zonedNow(timezone).date)); }, [date, person, setValue, timezone]);

  // Lets doctor cards elsewhere on the page preselect a doctor.
  useEffect(() => {
    const pick = (e: Event) => {
      const p = practitioners.find((x) => x.id === (e as CustomEvent<string>).detail);
      if (p) { setValue("practitionerId", p.id); setValue("consultationType", p.consultationTypes[0].id); setValue("time", ""); }
    };
    window.addEventListener("pick-practitioner", pick);
    return () => window.removeEventListener("pick-practitioner", pick);
  }, [practitioners, setValue]);

  const loadSlots = useCallback(async (signal?: AbortSignal) => {
    if (!date) return;
    setSlots(null); setSlotError("");
    try {
      const res = await fetch(`/api/slots?site=${siteKey}&practitioner=${practitionerId}&date=${date}`, { signal });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      setSlots(body.slots);
    } catch (e) {
      if ((e as Error).name !== "AbortError") { setSlots([]); setSlotError("Could not load times. Please retry or call us."); }
    }
  }, [siteKey, practitionerId, date]);
  useEffect(() => {
    const c = new AbortController();
    setValue("time", "");
    loadSlots(c.signal);
    return () => c.abort();
  }, [loadSlots, setValue]);

  const hasDay = (d: string) => person.availability.some((a) => a.day === new Date(`${d}T00:00:00Z`).getUTCDay());
  const monthStart = new Date(`${calendarMonth}-01T00:00:00Z`);
  const monthDayCount = new Date(Date.UTC(monthStart.getUTCFullYear(), monthStart.getUTCMonth() + 1, 0)).getUTCDate();
  const calendarCellCount = Math.ceil((monthStart.getUTCDay() + monthDayCount) / 7) * 7;
  const calendarDates = Array.from({ length: calendarCellCount }, (_, index) => {
    const day = index - monthStart.getUTCDay() + 1;
    return day > 0 && day <= monthDayCount ? addDays(`${calendarMonth}-01`, day - 1) : null;
  });
  const calendarWeeks = Array.from({ length: calendarCellCount / 7 }, (_, index) => calendarDates.slice(index * 7, (index + 1) * 7));
  const monthLabel = new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" }).format(monthStart);
  const shiftMonth = (amount: number) => {
    const nextMonth = new Date(Date.UTC(monthStart.getUTCFullYear(), monthStart.getUTCMonth() + amount, 1)).toISOString().slice(0, 7);
    setCalendarMonth(nextMonth);
  };

  // Every time this person could take on the chosen date; the API set marks which are still free, so taken slots render disabled.
  const gridSlots = useMemo(() => {
    if (!date) return [];
    const s = new Set<string>();
    for (const w of person.availability.filter((a) => a.day === new Date(`${date}T00:00:00Z`).getUTCDay()))
      for (let m = toMin(w.start); m + person.slotMinutes <= toMin(w.end); m += person.slotMinutes) s.add(toTime(m));
    return [...s].sort();
  }, [person, date]);
  const free = new Set(slots ?? []);
  const morning = gridSlots.filter((t) => t < "12:00");
  const evening = gridSlots.filter((t) => t >= "12:00");

  const submit = handleSubmit(async (values) => {
    setServerError("");
    try {
      const res = await fetch("/api/appointments", { method: "POST", body: JSON.stringify(values) });
      const body = await res.json();
      if (res.ok) { setDone(body); return; }
      setServerError(body.error ?? "Something went wrong.");
      if (res.status === 409) { setValue("time", ""); loadSlots(); document.getElementById("time")?.scrollIntoView({ block: "center" }); }
    } catch { setServerError("No connection. Please try again or call us."); }
  });

  // Move focus to the confirmation heading after the form unmounts it.
  useEffect(() => { if (done) doneRef.current?.focus(); }, [done]);

  if (done)
    return (
      <div role="status" className="space-y-4">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gold/15">
            <CheckCircle2 className="size-7 text-gold" aria-hidden />
          </span>
          <div className="min-w-0">
            <h3 ref={doneRef} tabIndex={-1} className="text-xl font-semibold">Request received</h3>
            <p className="mt-1 text-sm text-muted-foreground">It is not confirmed until the team contacts you.</p>
          </div>
        </div>
        <dl className="rounded-card border border-line bg-surface p-4 text-sm">
          <div className="flex justify-between gap-4 py-1"><dt className="text-muted-foreground">Doctor</dt><dd className="text-right">{person.name}</dd></div>
          <div className="flex justify-between gap-4 py-1"><dt className="text-muted-foreground">Type</dt><dd className="text-right">{type.label} · {money(type.fee, currency)}</dd></div>
          <div className="flex justify-between gap-4 py-1"><dt className="text-muted-foreground">When</dt><dd className="text-right">{done.date} at {time12(done.time)} · {tzLabel(timezone)}</dd></div>
          <div className="flex justify-between gap-4 py-1"><dt className="text-muted-foreground">Status</dt><dd className="capitalize">{done.status}</dd></div>
          <div className="flex justify-between gap-4 py-1"><dt className="text-muted-foreground">Reference</dt><dd className="font-semibold">{done.reference}</dd></div>
        </dl>
        <Button variant="outline" onClick={() => { reset(); setDone(null); setSlots(null); setSlotError(""); setServerError(""); }}>Book another</Button>
      </div>
    );

  const slotBtn = (t: string) => {
    const isFree = free.has(t);
    return (
      <button key={t} type="button" disabled={!isFree} aria-pressed={time === t} onClick={() => setValue("time", t, { shouldValidate: true })}
        className={cn("rounded-card border px-3 py-2 text-sm transition-colors",
          time === t ? "border-gold bg-brand font-medium text-brand-fg ring-1 ring-inset ring-gold"
            : isFree ? "border-line bg-surface hover:border-brand/40 hover:bg-brand-soft"
              : "cursor-not-allowed border-line/60 bg-muted text-muted-foreground/50")}>{time12(t)}</button>
    );
  };

  return (
    <form id="appointment-form" aria-label="Appointment request" onSubmit={submit} noValidate className="space-y-7">
      <section className="space-y-4">
        <StepHeading number={1} title="Visit details" description="Choose your doctor and consultation type." />
        <div className="grid gap-4 sm:grid-cols-2">
          {practitioners.length > 1 && (
            <Field label="Doctor" className="sm:col-span-2">
              <Select required {...register("practitionerId", { onChange: (e) => setValue("consultationType", practitioners.find((p) => p.id === e.target.value)!.consultationTypes[0].id) })}>
                {practitioners.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.specialty}</option>)}
              </Select>
            </Field>
          )}
          {modes.length > 1 ? (
            <fieldset className="sm:col-span-2">
              <legend className="mb-1.5 text-sm font-medium">How would you like to meet?</legend>
              <div className="grid grid-cols-2 gap-2">
                {(["in-person", "video"] as const).filter((m) => modes.includes(m)).map((m) => (
                  <button key={m} type="button" aria-pressed={type.mode === m} onClick={() => setMode(m)}
                    className={cn("flex items-center gap-2 rounded-card border p-3 text-left text-sm font-medium transition-colors",
                      type.mode === m ? "border-brand bg-brand-soft text-brand" : "border-line bg-surface hover:bg-brand-soft/50")}>
                    {m === "in-person" ? <Building2 className="size-5 shrink-0" aria-hidden /> : <Video className="size-5 shrink-0" aria-hidden />}
                    {m === "in-person" ? "In-person" : "Video"}
                  </button>
                ))}
              </div>
            </fieldset>
          ) : null}
          <Field id="consultationType" label="Consultation type" error={errors.consultationType?.message} className={modes.length > 1 ? "" : "sm:col-span-2"}>
            <Select id="consultationType" required aria-invalid={!!errors.consultationType} aria-describedby={errors.consultationType ? "consultationType-error" : undefined} {...register("consultationType")}>
              {person.consultationTypes.filter((c) => c.mode === type.mode).map((c) => <option key={c.id} value={c.id}>{c.label} · {money(c.fee, currency)}</option>)}
            </Select>
          </Field>
        </div>
      </section>

      <fieldset aria-invalid={!!errors.date} aria-describedby={errors.date ? "date-error" : undefined} className="space-y-3">
        <legend className="sr-only">Choose an appointment date</legend>
        <StepHeading number={2} title="Choose a date" description={`Available dates, shown in ${tzLabel(timezone)} time.`} />
        <div className="rounded-card border border-line bg-surface p-3 sm:p-4">
          <div className="mb-3 flex items-center justify-between">
            <button type="button" aria-label="Previous month" disabled={calendarMonth <= today.slice(0, 7)} onClick={() => shiftMonth(-1)}
              className="rounded-card p-2 text-muted-foreground transition-colors hover:bg-brand-soft hover:text-brand disabled:cursor-not-allowed disabled:opacity-40">
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <p aria-live="polite" className="text-sm font-semibold">{monthLabel}</p>
            <button type="button" aria-label="Next month" disabled={calendarMonth >= lastBookableDate.slice(0, 7)} onClick={() => shiftMonth(1)}
              className="rounded-card p-2 text-muted-foreground transition-colors hover:bg-brand-soft hover:text-brand disabled:cursor-not-allowed disabled:opacity-40">
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </div>
          {/* sm and up: month table. Below: scrollable day strip so 7 columns fit 320px. */}
          <div className="hidden sm:block">
            <table aria-label={`Available appointment dates for ${monthLabel}`} className="w-full table-fixed text-center">
              <thead>
                <tr>{DAY_NAMES.map((day) => <th key={day} scope="col" className="py-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{day}</th>)}</tr>
              </thead>
              <tbody>
                {calendarWeeks.map((week, weekIndex) => (
                  <tr key={weekIndex}>
                    {week.map((d, dayIndex) => {
                      if (!d) return <td key={`empty-${weekIndex}-${dayIndex}`} aria-hidden className="p-1" />;
                      const open = d >= today && d <= lastBookableDate && hasDay(d);
                      const dateLabel = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));
                      return (
                        <td key={d} className="p-1">
                          <button type="button" disabled={!open} onClick={() => setValue("date", d, { shouldValidate: true })}
                            aria-label={dateLabel} aria-pressed={date === d}
                            className={cn("mx-auto flex size-10 items-center justify-center rounded-full text-sm transition-colors",
                              date === d ? "bg-brand font-semibold text-brand-fg ring-1 ring-inset ring-gold"
                                : open ? "text-foreground hover:bg-brand-soft hover:text-brand"
                                  : "cursor-not-allowed text-muted-foreground/35")}>
                            {Number(d.slice(8))}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="sm:hidden">
            <div className="flex gap-2 overflow-x-auto pb-2" role="group" aria-label={`Available dates for ${monthLabel}`}>
              {calendarDates.filter(Boolean).map((d) => {
                const open = d! >= today && d! <= lastBookableDate && hasDay(d!);
                const dateLabel = new Intl.DateTimeFormat("en", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${d!}T00:00:00Z`));
                return (
                  <button key={d} type="button" aria-pressed={date === d} disabled={!open} onClick={() => setValue("date", d!, { shouldValidate: true })}
                    aria-label={dateLabel}
                    className={cn("shrink-0 rounded-card border px-3 py-2 text-sm transition-colors",
                      date === d ? "border-brand bg-brand font-medium text-brand-fg ring-1 ring-inset ring-gold"
                        : open ? "border-line bg-surface hover:border-brand/40 hover:bg-brand-soft"
                          : "cursor-not-allowed border-line/60 bg-muted text-muted-foreground/50")}>
                    {dateLabel}
                  </button>
                );
              })}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Swipe for more days.</p>
            {calendarDates.every((d) => !d || !(d >= today && d <= lastBookableDate && hasDay(d))) && <p className="mt-1 text-xs text-muted-foreground">No open days this month. Use the arrows above to move to the next month.</p>}
          </div>
        </div>
        {errors.date && <p id="date-error" role="alert" className="text-sm text-destructive">{errors.date.message}</p>}
      </fieldset>

      <fieldset id="time" aria-invalid={!!errors.time} aria-describedby={errors.time ? "time-error" : undefined} className="space-y-3">
        <legend className="sr-only">Choose an appointment time</legend>
        <StepHeading number={3} title="Choose a time" description={`Times are shown in ${tzLabel(timezone)} time.`} />
        <div aria-live="polite" aria-busy={slots === null} className="space-y-3">
          {slotError && <p role="alert" className="text-sm text-destructive">{slotError} <button type="button" className="underline" onClick={() => loadSlots()}>Retry</button></p>}
          {slots === null && !slotError && (
            <div>
              <p role="status" className="mb-2 text-sm text-muted-foreground">Loading available times…</p>
              <div className="flex flex-wrap gap-2" aria-hidden>
                {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-10 w-20 rounded-card border border-line/50" />)}
              </div>
            </div>
          )}
          {!slotError && slots !== null && gridSlots.length === 0 && <p className="text-sm text-muted-foreground">No appointments are scheduled on this day. Choose another date.</p>}
          {!slotError && gridSlots.length > 0 && slots?.length === 0 && <p className="text-sm text-muted-foreground">No free times on this date. Try another day.</p>}
          {morning.length > 0 && (
            <div>
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><Clock3 className="size-3.5" aria-hidden />Morning</p>
              <div className="flex flex-wrap gap-2">{morning.map(slotBtn)}</div>
            </div>
          )}
          {evening.length > 0 && (
            <div>
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><Clock3 className="size-3.5" aria-hidden />Afternoon &amp; evening</p>
              <div className="flex flex-wrap gap-2">{evening.map(slotBtn)}</div>
            </div>
          )}
        </div>
        {errors.time && <p id="time-error" role="alert" className="text-sm text-destructive">{errors.time.message}</p>}
      </fieldset>

      <section className="space-y-4">
        <StepHeading number={4} title="Your details" description="We’ll use these details to follow up about your request." />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="patientName" label="Patient name (required)" error={errors.patientName?.message}><Input id="patientName" required autoComplete="name" aria-invalid={!!errors.patientName} aria-describedby={errors.patientName ? "patientName-error" : undefined} {...register("patientName")} /></Field>
          <Field id="phone" label="Phone number (required)" error={errors.phone?.message}><Input id="phone" required type="tel" autoComplete="tel" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "phone-error" : undefined} {...register("phone")} /></Field>
          <Field id="email" label="Email (optional)" error={errors.email?.message} className="sm:col-span-2"><Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} {...register("email")} /></Field>
        </div>
      </section>

      {withIntake && (
        <fieldset className="grid gap-4 rounded-card bg-brand-soft p-4 sm:grid-cols-2">
          <legend className="sr-only">Patient intake</legend>
          <p className="font-semibold sm:col-span-2">Patient intake (all optional)</p>
          <Field label="Age group"><Select {...register("intake.ageGroup")}><option value="">Prefer not to say</option><option>18–40</option><option>41–60</option><option>Over 60</option><option>Under 18 (parent or guardian booking)</option></Select></Field>
          <Field label="City"><Input {...register("intake.city")} /></Field>
          <Field label="Preferred language"><Input {...register("intake.language")} /></Field>
          <Field label="Known allergies"><Input {...register("intake.allergies")} /></Field>
        </fieldset>
      )}

      <Field id="reason" label="Reason for visit (optional)" error={errors.reason?.message}><Textarea id="reason" rows={2} aria-invalid={!!errors.reason} aria-describedby={errors.reason ? "reason-error" : undefined} {...register("reason")} /></Field>
      <label className="flex gap-3 rounded-card border border-line bg-brand-soft/40 p-3 text-sm leading-relaxed">
        <input type="checkbox" required className="mt-1 size-4 shrink-0 accent-brand" aria-invalid={!!errors.consent} aria-describedby={errors.consent ? "consent-error" : undefined} {...register("consent")} />
        {withIntake ? "I consent to an online consultation and to my details being used to arrange it." : "I agree that my details may be used to arrange this appointment."}</label>
      <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />Share only details needed to arrange your appointment.</p>
      {errors.consent && <p id="consent-error" role="alert" className="text-sm text-destructive">{errors.consent.message}</p>}
      {serverError && <p role="alert" className="rounded-card border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">{serverError}</p>}

      <div className="sticky bottom-20 z-20 -mx-5 border-t border-line bg-surface/95 px-5 pt-3 pb-1 backdrop-blur md:bottom-0 md:-mx-8 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{person.name}</p>
            <p className="truncate text-sm text-muted-foreground">
              {type.label} · {money(type.fee, currency)}
              {date ? ` · ${new Intl.DateTimeFormat("en", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`))}` : ""}
              {time ? ` · ${time12(time)}` : " · choose a time"}
            </p>
          </div>
          <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>{isSubmitting ? <><Loader2 className="animate-spin" aria-hidden />Sending request…</> : <><CalendarCheck aria-hidden />Request appointment</>}</Button>
        </div>
      </div>
    </form>
  );
}
