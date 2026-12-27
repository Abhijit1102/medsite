import { NextResponse } from "next/server";
import { openSlots } from "@/lib/booking/slots";
import { db, getSiteByKey } from "@/lib/db";
import { clientIp, fail } from "@/lib/utils/http";
import { rateLimit } from "@/lib/utils/rate-limit";

export async function GET(req: Request) {
  if (!rateLimit(`slots:${clientIp(req)}`, 60, 60_000)) return fail("Too many requests.", 429);
  const q = new URL(req.url).searchParams;
  const site = await getSiteByKey(q.get("site") ?? "");
  const p = site?.practitioners.find((x) => x.id === q.get("practitioner"));
  const date = q.get("date") ?? "";
  if (!site || !p || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail("Invalid request.", 400);
  try {
    return NextResponse.json({ slots: openSlots(p, date, await db.bookedTimes(p.id, date), site.timezone) });
  } catch {
    return fail("Could not load times. Please call us instead.", 503);
  }
}
