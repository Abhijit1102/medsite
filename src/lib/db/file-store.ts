import fs from "node:fs";
import path from "node:path";
import type { Appointment, AppointmentStatus, Message } from "@/types/appointment";
import type { Site } from "@/types/site";
import { SlotTakenError, siteKey, type Store } from "./types";

interface Data {
  sites: Record<string, Site>;
  appointments: Appointment[];
  demoAppointmentStatuses: Record<string, Record<string, AppointmentStatus>>;
  messages: Message[];
  events: Record<string, Record<string, number>>;
}

const FILE = path.join(process.cwd(), ".data", "db.json");
const empty = (): Data => ({ sites: {}, appointments: [], demoAppointmentStatuses: {}, messages: [], events: {} });
let memory: Data | null = null;

function read(): Data {
  if (memory) return memory;
  try { return { ...empty(), ...JSON.parse(fs.readFileSync(FILE, "utf8")) }; }
  catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return empty();
    throw e; // never silently overwrite a corrupt database
  }
}

function write(data: Data) {
  if (memory) { memory = data; return; }
  try {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.writeFileSync(`${FILE}.tmp`, JSON.stringify(data, null, 2));
    fs.renameSync(`${FILE}.tmp`, FILE);
  } catch (e) {
    console.warn("Storage is not writable; using temporary memory.", (e as Error).message);
    memory = data;
    fileStore.kind = "memory";
  }
}

const clash = (list: Appointment[], a: Appointment) =>
  list.some((x) => x.id !== a.id && x.status !== "cancelled" && x.practitionerId === a.practitionerId && x.date === a.date && x.time === a.time);

/**
 * Demo persistence. All reads and writes are synchronous, so check-then-insert is atomic
 * within one Node process. Use Supabase for anything with more than one instance.
 */
export const fileStore: Store = {
  kind: "file",
  async getSiteOverrides() { return Object.values(read().sites); },
  async saveSite(site) { const d = read(); d.sites[siteKey(site)] = site; write(d); },
  async listAppointments() { return read().appointments; },
  async bookedTimes(practitionerId, date) {
    return read().appointments.filter((a) => a.practitionerId === practitionerId && a.date === date && a.status !== "cancelled").map((a) => a.time);
  },
  async createAppointment(a) {
    const d = read();
    if (clash(d.appointments, a)) throw new SlotTakenError();
    d.appointments.push(a);
    write(d);
  },
  async updateStatus(id, status) {
    const d = read();
    const a = d.appointments.find((x) => x.id === id);
    if (!a) return false;
    if (status !== "cancelled" && clash(d.appointments, a)) throw new SlotTakenError();
    a.status = status;
    write(d);
    return true;
  },
  async listDemoAppointmentStatuses(siteSlug) {
    return read().demoAppointmentStatuses[siteSlug] ?? {};
  },
  async updateDemoAppointmentStatus(siteSlug, id, status) {
    const d = read();
    (d.demoAppointmentStatuses[siteSlug] ??= {})[id] = status;
    write(d);
  },
  async addMessage(m) { const d = read(); d.messages = [...d.messages, m].slice(-500); write(d); },
  async listMessages() { return read().messages; },
  async addEvent(key, type) { const d = read(); (d.events[key] ??= {})[type] = (d.events[key][type] ?? 0) + 1; write(d); },
  async countEvents(key) { return read().events[key] ?? {}; },
};
