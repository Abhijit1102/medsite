"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Select } from "@/components/ui/field";
import { time12 } from "@/lib/utils/format";
import type { Appointment, AppointmentStatus } from "@/types/appointment";
import type { Site } from "@/types/site";

export function Appointments({ site, appointments, apiEndpoint = "/api/admin/appointments", apiSiteKey, readOnly = false, samplePreview = false }: {
  site: Site; appointments: Appointment[]; apiEndpoint?: string; apiSiteKey?: string; readOnly?: boolean; samplePreview?: boolean;
}) {
  const router = useRouter();
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  async function update(id: string, status: AppointmentStatus) {
    setError(""); setBusy(id);
    try {
      const res = await fetch(apiEndpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status, ...(apiSiteKey ? { siteKey: apiSiteKey } : {}) }),
      });
      const result = await res.json().catch(() => null) as { error?: string } | null;
      if (!res.ok) setError(result?.error ?? "Update failed.");
      else router.refresh();
    } catch {
      setError("Update failed. Check your connection and try again.");
    } finally {
      setBusy("");
    }
  }
  const rows = appointments.filter((a) => !filter || a.status === filter).sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
  return (
    <div className="space-y-3">
      <Select aria-label="Filter by status" className="w-48" value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="">All statuses</option><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="cancelled">Cancelled</option>
      </Select>
      {readOnly && <p className="text-sm text-muted-foreground">Sample records are for preview only and cannot be updated.</p>}
      {samplePreview && <p className="text-sm text-muted-foreground">These fictional sample statuses are saved separately and do not create or change real bookings.</p>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {rows.length === 0 && <p className="text-muted-foreground">No appointments to show.</p>}
      <ul className="space-y-3">
        {rows.map((a) => {
          const person = site.practitioners.find((p) => p.id === a.practitionerId);
          const type = person?.consultationTypes.find((c) => c.id === a.consultationType)?.label ?? a.consultationType;
          const intake = Object.entries(a.intake ?? {}).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join(" · ");
          return (
            <li key={a.id} className="flex flex-wrap items-start gap-3 rounded-lg border border-line bg-surface p-4">
              <div className="mr-auto min-w-0">
                <p className="font-semibold">{a.date} · {time12(a.time)} — {a.patientName}</p>
                <p className="text-sm">{a.phone}{a.email && ` · ${a.email}`}</p>
                <p className="text-sm text-muted-foreground">{person?.name ?? a.practitionerId} · {type} · Ref {a.id.slice(0, 8).toUpperCase()}</p>
                {a.reason && <p className="break-words text-sm">Reason: {a.reason}</p>}
                {intake && <p className="break-words text-sm text-muted-foreground">{intake}</p>}
              </div>
              <Select aria-label={`Status for ${a.patientName}`} className="w-36" value={a.status} disabled={readOnly || busy === a.id} onChange={(e) => update(a.id, e.target.value as AppointmentStatus)}>
                <option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="cancelled">Cancelled</option>
              </Select>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
