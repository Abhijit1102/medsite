import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { db, SlotTakenError } from "@/lib/db";
import { fail, parseBody } from "@/lib/utils/http";
import { statusSchema } from "@/lib/validation/schemas";

export async function PATCH(req: Request) {
  if (!(await isAdmin())) return fail("Please sign in.", 401);
  const { data, error } = await parseBody(req, statusSchema, { bucket: "admin", limit: 60 });
  if (error) return error;
  try {
    return (await db.updateStatus(data.id, data.status)) ? NextResponse.json({ ok: true }) : fail("Appointment not found.", 404);
  } catch (e) {
    return e instanceof SlotTakenError ? fail("Another booking now holds this slot.", 409) : fail("Could not update.", 503);
  }
}
