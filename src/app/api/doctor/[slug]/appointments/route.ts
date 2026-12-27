import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { db, getSite, siteKey, SlotTakenError } from "@/lib/db";
import { fail, parseBody } from "@/lib/utils/http";
import { statusSchema } from "@/lib/validation/schemas";

type Props = { params: Promise<{ slug: string }> };

export async function PATCH(req: Request, { params }: Props) {
  if (!(await isAdmin())) return fail("Please sign in.", 401);

  const site = await getSite("doctor", (await params).slug);
  if (!site) return fail("Practice not found.", 404);

  const { data, error } = await parseBody(req, statusSchema, { bucket: "admin", limit: 60 });
  if (error) return error;

  try {
    const appointment = (await db.listAppointments()).find(
      (item) => item.id === data.id && item.siteSlug === siteKey(site),
    );
    if (!appointment) return fail("Appointment not found.", 404);
    return (await db.updateStatus(data.id, data.status))
      ? NextResponse.json({ ok: true })
      : fail("Appointment not found.", 404);
  } catch (error) {
    if (error instanceof SlotTakenError) return fail("Another booking now holds this slot.", 409);
    console.error("Could not update doctor appointment:", (error as Error).message);
    return fail("Could not update appointment.", 503);
  }
}
