import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { db, getSites, siteKey } from "@/lib/db";
import { fail, parseBody } from "@/lib/utils/http";
import { siteSchema } from "@/lib/validation/schemas";

export async function PUT(req: Request) {
  if (!(await isAdmin())) return fail("Please sign in.", 401);
  const { data, error } = await parseBody(req, siteSchema, { bucket: "admin", limit: 60, maxBytes: 200_000 });
  if (error) return error;
  const sites = await getSites();
  if (!sites.some((s) => siteKey(s) === siteKey(data))) return fail("Slug and template type cannot be changed here.", 400);
  const otherIds = new Set(sites.filter((s) => siteKey(s) !== siteKey(data)).flatMap((s) => s.practitioners.map((p) => p.id)));
  const ids = data.practitioners.map((p) => p.id);
  if (new Set(ids).size !== ids.length || ids.some((id) => otherIds.has(id))) return fail("Doctor ids must be unique.", 400);
  try {
    await db.saveSite(data);
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch {
    return fail("Could not save changes.", 503);
  }
}
