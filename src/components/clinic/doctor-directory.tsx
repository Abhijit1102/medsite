"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BadgeCheck, CalendarClock, GraduationCap, Stethoscope } from "lucide-react";
import { PickButton } from "@/components/booking/pick-button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
      <div className="grid gap-4 md:grid-cols-3">
        {visible.map((p) => (
          <Card key={p.id} className="group flex flex-col overflow-hidden transition-shadow hover:shadow-md">
            <div className="relative">
              <Portrait person={p} className="aspect-[4/5] w-full rounded-card" />
              <div className="absolute left-3 top-3">
                <Badge variant="secondary" className="bg-surface/90 text-ink shadow-sm backdrop-blur">
                  <span className="size-2 rounded-full bg-green-500" />
                  Accepting patients
                </Badge>
              </div>
            </div>
            <div className="flex flex-1 flex-col gap-2 p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-lg font-semibold leading-snug">{p.name}</h3>
                <BadgeCheck className="mt-1 size-5 shrink-0 text-brand" aria-hidden />
              </div>
              <p className="text-sm font-medium text-brand">{p.specialty}</p>
              <div className="space-y-1.5 text-sm text-muted-foreground">
                <p className="flex items-center gap-2"><GraduationCap className="size-4 shrink-0" aria-hidden />{p.qualifications} · {p.experienceYears} yrs exp</p>
                <p className="flex items-center gap-2"><Stethoscope className="size-4 shrink-0" aria-hidden />Reg. {p.registration}</p>
                {mounted && nextAvailable(p, timezone) ? (
                  <p className="flex items-center gap-2"><CalendarClock className="size-4 shrink-0 text-brand" aria-hidden />Next available <strong className="font-medium text-ink">{nextAvailable(p, timezone)}</strong></p>
                ) : null}
              </div>
              <div className="mt-1 flex items-center justify-between border-t border-line pt-3">
                <p className="text-sm text-muted-foreground">From <strong className="text-base font-semibold text-ink">{money(Math.min(...p.consultationTypes.map((c) => c.fee)), currency)}</strong></p>
                <PickButton practitionerId={p.id} />
              </div>
              {profileBaseHref && (
                <Link href={`${profileBaseHref}/${p.id}`} className="text-sm font-medium text-brand hover:underline">View full profile →</Link>
              )}
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
