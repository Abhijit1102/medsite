import { EVENT_TYPES, type Appointment, type AppointmentStatus, type Message } from "@/types/appointment";
import { SlotTakenError, siteKey, type Store } from "./types";

/** Uses Supabase's REST API directly, so no SDK dependency. Server only (service role key). */
async function rest(pathname: string, init: RequestInit & { prefer?: string } = {}) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  const res = await fetch(`${process.env.SUPABASE_URL}/rest/v1/${pathname}`, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
    headers: {
      apikey: key,
      // Legacy JWT keys also go in Authorization; new sb_secret_ keys must not.
      ...(key.startsWith("eyJ") ? { Authorization: `Bearer ${key}` } : {}),
      "Content-Type": "application/json",
      ...(init.prefer ? { Prefer: init.prefer } : {}),
    },
  });
  if (res.status === 409 && pathname.startsWith("appointments")) throw new SlotTakenError();
  if (!res.ok) throw new Error(`Database error ${res.status}`);
  return res;
}

const toRow = (a: Appointment) => ({
  id: a.id, site_slug: a.siteSlug, practitioner_id: a.practitionerId, patient_name: a.patientName, phone: a.phone,
  email: a.email || null, date: a.date, time: a.time, consultation_type: a.consultationType, reason: a.reason || null,
  intake: a.intake ?? null, status: a.status, created_at: a.createdAt,
});
type Row = ReturnType<typeof toRow>;
const fromRow = (r: Row): Appointment => ({
  id: r.id, siteSlug: r.site_slug, practitionerId: r.practitioner_id, patientName: r.patient_name, phone: r.phone,
  email: r.email ?? undefined, date: r.date, time: r.time, consultationType: r.consultation_type, reason: r.reason ?? undefined,
  intake: r.intake ?? undefined, status: r.status, createdAt: r.created_at,
});
const q = encodeURIComponent;

export const supabaseStore: Store = {
  kind: "supabase",
  async getSiteOverrides() { return (await (await rest("sites?select=data")).json()).map((r: { data: unknown }) => r.data); },
  async saveSite(site) {
    await rest("sites?on_conflict=key", { method: "POST", prefer: "resolution=merge-duplicates", body: JSON.stringify({ key: siteKey(site), data: site }) });
  },
  async listAppointments() { return (await (await rest("appointments?select=*&order=date.desc,time.desc&limit=500")).json()).map(fromRow); },
  async bookedTimes(practitionerId, date) {
    const rows = await (await rest(`appointments?select=time&practitioner_id=eq.${q(practitionerId)}&date=eq.${q(date)}&status=neq.cancelled`)).json();
    return rows.map((r: { time: string }) => r.time);
  },
  async createAppointment(a) { await rest("appointments", { method: "POST", body: JSON.stringify(toRow(a)) }); },
  async updateStatus(id, status) {
    const res = await rest(`appointments?id=eq.${q(id)}`, { method: "PATCH", prefer: "return=representation", body: JSON.stringify({ status }) });
    return (await res.json()).length > 0;
  },
  async listDemoAppointmentStatuses(siteSlug) {
    const rows: { appointment_id: string; status: AppointmentStatus }[] = await (await rest(
      `demo_appointment_statuses?select=appointment_id,status&site_slug=eq.${q(siteSlug)}`,
    )).json();
    return Object.fromEntries(rows.map((row) => [row.appointment_id, row.status]));
  },
  async updateDemoAppointmentStatus(siteSlug, id, status) {
    await rest("demo_appointment_statuses?on_conflict=site_slug,appointment_id", {
      method: "POST",
      prefer: "resolution=merge-duplicates",
      body: JSON.stringify({ site_slug: siteSlug, appointment_id: id, status }),
    });
  },
  async addMessage(m) {
    await rest("messages", { method: "POST", body: JSON.stringify({ id: m.id, site_slug: m.siteSlug, name: m.name, contact: m.contact, body: m.body, source: m.source, created_at: m.createdAt }) });
  },
  async listMessages() {
    const rows = await (await rest("messages?select=*&order=created_at.desc&limit=200")).json();
    return rows.map((r: Record<string, string>): Message => ({ id: r.id, siteSlug: r.site_slug, name: r.name, contact: r.contact, body: r.body, source: r.source as Message["source"], createdAt: r.created_at }));
  },
  async addEvent(key, type) { await rest("events", { method: "POST", body: JSON.stringify({ site_key: key, type }) }); },
  async countEvents(key) {
    const entries = await Promise.all(EVENT_TYPES.map(async (type) => {
      const res = await rest(`events?select=type&site_key=eq.${q(key)}&type=eq.${type}`, { method: "HEAD", prefer: "count=exact" });
      return [type, Number(res.headers.get("content-range")?.split("/")[1] ?? 0)] as const;
    }));
    return Object.fromEntries(entries);
  },
};
