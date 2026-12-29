"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BadgeCheck, CalendarClock, GraduationCap, Stethoscope } from "lucide-react";
import { PickButton } from "@/components/booking/pick-button";
import { addDays, BOOKING_DAYS, zonedNow } from "@/lib/booking/slots";
import { cn } from "@/lib/utils/cn";
import { DAY_NAMES, money, time12 } from "@/lib/utils/format";
import type { Department } from "@/types/clinic";
import type { Practitioner } from "@/types/doctor";
import { Portrait } from "@/components/shared/portrait";

/** "Mon · 9:00 AM" on the next day this person works, or null if none in the window. */
function nextAvailable(p: Practitioner, timezone: string) {
  const today = zonedNow(timezone).date;
  for (let i = 0; i <= BOOKING_DAYS; i++) {
    const d = addDays(today, i);
    const day = new Date(`${d}T00:00:00Z`).getUTCDay();
    const w = p.availability.filter((a) => a.day === day)[0];
    if (w) return `${i === 0 ? "Today" : DAY_NAMES[day]} · ${time12(w.start)}`;
  }
  return null;
}

export function DoctorDirectory({ departments, doctors, currency, timezone, profileBaseHref }: { departments: Department[]; doctors: Practitioner[]; currency: string; timezone: string; profileBaseHref?: string }) {
  const [active, setActive] = useState("");
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const visible = doctors.filter((p) => !active || p.departmentId === active);
  return (
    <>
      <div role="group" aria-label="Filter by department" className="mb-6 flex flex-wrap gap-2">
        {[{ id: "", name: "All" }, ...departments].map((d) => (
          <button key={d.id} aria-pressed={active === d.id} onClick={() => setActive(d.id)}
            className={cn("rounded-full border px-4 py-2 text-sm font-medium transition-colors", active === d.id ? "border-brand bg-brand text-brand-fg" : "border-line bg-surface text-ink hover:border-brand/40 hover:text-brand")}>{d.name}</button>
        ))}
      </div>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((p) => (
          <article key={p.id} className="group flex flex-col overflow-hidden rounded-card border border-line bg-surface transition-shadow duration-200 hover:shadow-[0_12px_40px_-18px_rgb(18_40_63/0.18)]">
            <div className="relative">
              <Portrait person={p} className="aspect-[4/5] w-full" />
              <div className="absolute left-3 top-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/92 px-2.5 py-1 text-xs font-medium text-ink shadow-sm backdrop-blur-sm">
                  <span className="size-1.5 rounded-full bg-brand" aria-hidden />
                  Accepting patients
                </span>
              </div>
            </div>
            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-heading text-xl leading-snug text-ink">{p.name}</h3>
                  <p className="mt-0.5 text-sm font-medium text-brand">{p.specialty}</p>
                </div>
                <BadgeCheck className="mt-1 size-5 shrink-0 text-brand" aria-hidden />
              </div>
              <dl className="mt-4 space-y-2 text-sm text-muted-foreground">
                <div className="flex items-start gap-2">
                  <GraduationCap className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
                  <span>{p.qualifications}<span className="mx-1 text-line">·</span>{p.experienceYears} yrs</span>
                </div>
                <div className="flex items-start gap-2">
                  <Stethoscope className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
                  <span>Reg. {p.registration}</span>
                </div>
                {mounted && nextAvailable(p, timezone) ? (
                  <div className="flex items-start gap-2">
                    <CalendarClock className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
                    <span>Next available <strong className="font-semibold text-ink">{nextAvailable(p, timezone)}</strong></span>
                  </div>
                ) : null}
              </dl>
              <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4 mt-5">
                <div className="text-sm text-muted-foreground">
                  From <strong className="block text-lg font-semibold text-ink">{money(Math.min(...p.consultationTypes.map((c) => c.fee)), currency)}</strong>
                </div>
                <PickButton practitionerId={p.id} />
              </div>
              {profileBaseHref && (
                <Link href={`${profileBaseHref}/${p.id}`} className="text-sm font-medium text-brand hover:underline">View full profile →</Link>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
