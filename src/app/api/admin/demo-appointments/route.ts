import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { db, getSiteByKey, siteKey } from "@/lib/db";
import { isDemoAppointmentId } from "@/lib/data/demo-dashboard";
import { fail, parseBody } from "@/lib/utils/http";
import { demoStatusSchema } from "@/lib/validation/schemas";

export async function PATCH(req: Request) {
  if (!(await isAdmin())) return fail("Please sign in.", 401);
  const { data, error } = await parseBody(req, demoStatusSchema, { bucket: "admin", limit: 60 });
  if (error) return error;

  const site = await getSiteByKey(data.siteKey);
  if (!site?.isDemo) return fail("Demo practice not found.", 404);
  if (!site.practitioners.length || !isDemoAppointmentId(data.id))
    return fail("Sample appointment not found.", 404);

  try {
    await db.updateDemoAppointmentStatus(siteKey(site), data.id, data.status);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Could not update demo appointment status:", (error as Error).message);
    return fail("Could not update sample appointment status.", 503);
  }
}
