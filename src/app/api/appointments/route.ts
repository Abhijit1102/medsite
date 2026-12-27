import { NextResponse } from "next/server";
import { openSlots } from "@/lib/booking/slots";
import { db, getSiteByKey, siteKey, SlotTakenError } from "@/lib/db";
import { notify } from "@/lib/email";
import { fail, parseBody } from "@/lib/utils/http";
import { bookingSchema } from "@/lib/validation/schemas";

export async function POST(req: Request) {
  const { data, error } = await parseBody(req, bookingSchema, { bucket: "book", limit: 6 });
  if (error) return error;
  const site = await getSiteByKey(data.siteSlug);
  const p = site?.practitioners.find((x) => x.id === data.practitionerId);
  if (!site || !p) return fail("Unknown doctor.", 404);
  if (!p.consultationTypes.some((c) => c.id === data.consultationType)) return fail("Choose a consultation type.", 400);

  try {
    // Do not accept a real patient's booking into storage that will vanish on restart.
    if (!site.isDemo && db.kind === "memory") return fail("Online booking is unavailable. Please call us.", 503);
    const taken = await db.bookedTimes(p.id, data.date);
    if (!openSlots(p, data.date, taken, site.timezone).includes(data.time)) {
      return taken.includes(data.time) ? fail(new SlotTakenError().message, 409) : fail("That time is not available.", 400);
    }
    const { consent: _consent, siteSlug: _key, ...fields } = data;
    const appointment = { ...fields, id: crypto.randomUUID(), siteSlug: siteKey(site), status: "pending" as const, createdAt: new Date().toISOString() };
    await db.createAppointment(appointment);
    await db.addEvent(siteKey(site), "booking_submit").catch(() => {});
    // No patient details in the email: staff read them in the dashboard.
    await notify(`New appointment request: ${site.name}`, `A new request for ${data.date} ${data.time} is waiting in the dashboard.`);
    return NextResponse.json({ reference: appointment.id.slice(0, 8).toUpperCase(), status: appointment.status, date: data.date, time: data.time }, { status: 201 });
  } catch (e) {
    if (e instanceof SlotTakenError) return fail(e.message, 409);
    console.error("Booking failed:", (e as Error).message);
    return fail("We couldn't save your booking. Please call us.", 503);
  }
}
