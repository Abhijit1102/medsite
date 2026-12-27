import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import { rateLimit } from "./rate-limit";

export const fail = (message: string, status: number) => NextResponse.json({ error: message }, { status });

/** x-forwarded-for is only trustworthy behind a proxy that sets it (Vercel, nginx). */
export const clientIp = (req: Request) =>
  req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";

/** Rate limit, size limit, JSON parse and Zod validation in one place. */
export async function parseBody<T>(req: Request, schema: ZodType<T>, opts: { bucket: string; limit: number; windowMs?: number; maxBytes?: number }) {
  if (!rateLimit(`${opts.bucket}:${clientIp(req)}`, opts.limit, opts.windowMs ?? 60_000))
    return { error: fail("Too many requests. Please wait a minute and try again.", 429) };
  const text = await req.text();
  if (text.length > (opts.maxBytes ?? 20_000)) return { error: fail("Request is too large.", 413) };
  let json: unknown;
  try { json = JSON.parse(text); } catch { return { error: fail("Invalid JSON.", 400) }; }
  const result = schema.safeParse(json);
  if (!result.success) {
    const issue = result.error.issues[0];
    return { error: fail(`${issue.path.join(".") || "request"}: ${issue.message}`, 400) };
  }
  return { data: result.data };
}
