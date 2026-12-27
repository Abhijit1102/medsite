import { NextResponse } from "next/server";
import { authConfigured, checkCredentials, createSession, SESSION_COOKIE, SESSION_HOURS } from "@/lib/auth";
import { fail, parseBody } from "@/lib/utils/http";
import { rateLimit } from "@/lib/utils/rate-limit";
import { loginSchema } from "@/lib/validation/schemas";

export async function POST(req: Request) {
  if (!authConfigured()) return fail("Admin sign-in is not configured. Set ADMIN_PASSWORD (8+ characters).", 503);
  const { data, error } = await parseBody(req, loginSchema, { bucket: "login", limit: 5, windowMs: 300_000 });
  if (error) return error;
  // Global cap as well, since client IP headers can be spoofed without a trusted proxy.
  if (!rateLimit("login:all", 30, 300_000)) return fail("Too many attempts. Try again later.", 429);
  if (!(await checkCredentials(data.email, data.password).catch(() => false))) return fail("Incorrect sign-in details.", 401);
  const res = NextResponse.json({ ok: true });
  const secure = new URL(req.url).protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";
  res.cookies.set(SESSION_COOKIE, createSession(), { httpOnly: true, sameSite: "strict", secure, path: "/", maxAge: SESSION_HOURS * 3600 });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
