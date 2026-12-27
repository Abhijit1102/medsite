import { db, getSiteByKey, siteKey } from "@/lib/db";
import { parseBody } from "@/lib/utils/http";
import { eventSchema } from "@/lib/validation/schemas";

/** Anonymous conversion counters: no IP, cookie or patient data is stored. */
export async function POST(req: Request) {
  const { data, error } = await parseBody(req, eventSchema, { bucket: "events", limit: 40, maxBytes: 300 });
  if (error) return error;
  const site = await getSiteByKey(data.siteSlug);
  if (site) await db.addEvent(siteKey(site), data.type).catch(() => {});
  return new Response(null, { status: 204 });
}
