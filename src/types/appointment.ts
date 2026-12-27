export type AppointmentStatus = "pending" | "confirmed" | "cancelled";

export interface Intake { ageGroup?: string; city?: string; language?: string; allergies?: string }

export interface Appointment {
  id: string;
  siteSlug: string;
  practitionerId: string;
  patientName: string;
  phone: string;
  email?: string;
  date: string;
  time: string;
  consultationType: string;
  reason?: string;
  intake?: Intake;
  status: AppointmentStatus;
  createdAt: string;
}

export interface Message {
  id: string;
  siteSlug: string;
  name: string;
  contact: string;
  body: string;
  source: "contact-form" | "ai-escalation";
  createdAt: string;
}

export const EVENT_TYPES = ["page_view", "book_click", "call_click", "whatsapp_click", "contact_submit", "booking_submit"] as const;
export type EventType = (typeof EVENT_TYPES)[number];
