import type { Appointment, AppointmentStatus, EventType, Message } from "@/types/appointment";
import type { Site } from "@/types/site";

export class SlotTakenError extends Error {
  constructor() { super("That time slot has just been booked. Please pick another."); }
}

export interface Store {
  kind: "supabase" | "file" | "memory";
  getSiteOverrides(): Promise<Site[]>;
  saveSite(site: Site): Promise<void>;
  listAppointments(): Promise<Appointment[]>;
  bookedTimes(practitionerId: string, date: string): Promise<string[]>;
  createAppointment(a: Appointment): Promise<void>;
  updateStatus(id: string, status: AppointmentStatus): Promise<boolean>;
  listDemoAppointmentStatuses(siteSlug: string): Promise<Record<string, AppointmentStatus>>;
  updateDemoAppointmentStatus(siteSlug: string, id: string, status: AppointmentStatus): Promise<void>;
  addMessage(m: Message): Promise<void>;
  listMessages(): Promise<Message[]>;
  addEvent(siteSlug: string, type: EventType): Promise<void>;
  countEvents(siteKey: string): Promise<Record<string, number>>;
}

export const siteKey = (s: { kind: string; slug: string }) => `${s.kind}/${s.slug}`;
