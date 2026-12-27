import type { Appointment, Message } from "@/types/appointment";
import type { Site } from "@/types/site";

const rows: { name: string; phone: string; email: string; day: number; time: string; status: Appointment["status"]; createdDaysAgo: number }[] = [
  { name: "Alex Morgan", phone: "+1 202-555-0101", email: "alex.morgan@example.test", day: 1, time: "09:00", status: "confirmed", createdDaysAgo: 6 },
  { name: "Jordan Lee", phone: "+1 202-555-0102", email: "jordan.lee@example.test", day: 1, time: "11:30", status: "pending", createdDaysAgo: 5 },
  { name: "Taylor Brooks", phone: "+1 202-555-0103", email: "taylor.brooks@example.test", day: 2, time: "10:00", status: "confirmed", createdDaysAgo: 4 },
  { name: "Riley Chen", phone: "+1 202-555-0104", email: "riley.chen@example.test", day: 3, time: "15:00", status: "pending", createdDaysAgo: 3 },
  { name: "Sam Patel", phone: "+1 202-555-0105", email: "sam.patel@example.test", day: 5, time: "13:30", status: "confirmed", createdDaysAgo: 2 },
  { name: "Casey Rivera", phone: "+1 202-555-0106", email: "casey.rivera@example.test", day: 7, time: "11:00", status: "pending", createdDaysAgo: 1 },
  { name: "Jamie Wilson", phone: "+1 202-555-0107", email: "jamie.wilson@example.test", day: 9, time: "14:30", status: "cancelled", createdDaysAgo: 0 },
  { name: "Avery Kim", phone: "+1 202-555-0108", email: "avery.kim@example.test", day: 10, time: "09:30", status: "confirmed", createdDaysAgo: 0 },
];

const sampleAppointmentId = (index: number) =>
  `00000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`;

export function isDemoAppointmentId(id: string) {
  return rows.some((_, index) => sampleAppointmentId(index) === id);
}

function shiftDate(date: string, days: number) {
  const shifted = new Date(`${date}T12:00:00Z`);
  shifted.setUTCDate(shifted.getUTCDate() + days);
  return shifted.toISOString().slice(0, 10);
}

export function createDemoDashboardData(site: Site, today: string) {
  const practitioner = site.practitioners[0];
  if (!practitioner) return null;

  const siteSlug = `${site.kind}/${site.slug}`;
  const visitType = practitioner.consultationTypes[0]?.id ?? "consultation";

  const appointments: Appointment[] = rows.map((row, index) => ({
    id: sampleAppointmentId(index),
    siteSlug,
    practitionerId: practitioner.id,
    patientName: row.name,
    phone: row.phone,
    email: row.email,
    date: shiftDate(today, row.day),
    time: row.time,
    consultationType: visitType,
    reason: "General consultation",
    status: row.status,
    createdAt: `${shiftDate(today, -row.createdDaysAgo)}T16:00:00.000Z`,
  }));

  const messages: Message[] = [
    {
      id: "demo-message-1",
      siteSlug,
      name: "Morgan Taylor",
      contact: "morgan.taylor@example.test",
      body: "Could you share the available times for a first visit next week?",
      source: "contact-form",
      createdAt: `${shiftDate(today, -1)}T15:00:00.000Z`,
    },
    {
      id: "demo-message-2",
      siteSlug,
      name: "Robin Park",
      contact: "+1 202-555-0110",
      body: "I would like to ask about scheduling a follow-up appointment.",
      source: "contact-form",
      createdAt: `${shiftDate(today, -2)}T15:00:00.000Z`,
    },
  ];

  return {
    appointments,
    messages,
    events: {
      page_view: 248,
      book_click: 72,
      call_click: 31,
      whatsapp_click: 18,
      contact_submit: 12,
      booking_submit: 8,
    },
  };
}
