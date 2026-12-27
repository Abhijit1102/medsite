import { NextResponse } from "next/server";
import { db, getSiteByKey, siteKey } from "@/lib/db";
import { notify } from "@/lib/email";
import { fail, parseBody } from "@/lib/utils/http";
import { contactSchema } from "@/lib/validation/schemas";

export async function POST(req: Request) {
  const { data, error } = await parseBody(req, contactSchema, { bucket: "contact", limit: 5 });
  if (error) return error;
  const site = await getSiteByKey(data.siteSlug);
  if (!site) return fail("Unknown site.", 404);
  try {
    if (!site.isDemo && db.kind === "memory") return fail("The form is unavailable. Please call us.", 503);
    await db.addMessage({ id: crypto.randomUUID(), siteSlug: siteKey(site), name: data.name, contact: data.contact, body: data.body, source: data.source, createdAt: new Date().toISOString() });
    await db.addEvent(siteKey(site), "contact_submit").catch(() => {});
    await notify(`New website message: ${site.name}`, "A new message is waiting in the dashboard.");
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return fail("We couldn't send your message. Please call us.", 503);
  }
}
