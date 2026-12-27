import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "admin_session";
export const SESSION_HOURS = 8;

export const supabaseAuthEnabled = () =>
  Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY && process.env.ADMIN_EMAILS);
export const authConfigured = () => supabaseAuthEnabled() || (process.env.ADMIN_PASSWORD?.length ?? 0) >= 8;

const secret = () =>
  process.env.SESSION_SECRET ||
  crypto.createHash("sha256").update(`session:${process.env.ADMIN_PASSWORD ?? ""}:${process.env.SUPABASE_SERVICE_ROLE_KEY ?? ""}`).digest("hex");
const sign = (v: string) => crypto.createHmac("sha256", secret()).update(v).digest("base64url");
const equal = (a: string, b: string) => {
  const x = crypto.createHash("sha256").update(a).digest();
  const y = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(x, y);
};

export function createSession() {
  const exp = String(Date.now() + SESSION_HOURS * 3_600_000);
  return `${exp}.${sign(exp)}`;
}
export async function isAdmin() {
  if (!authConfigured()) return false;
  const [exp, sig] = ((await cookies()).get(SESSION_COOKIE)?.value ?? "").split(".");
  return Boolean(exp && sig && equal(sig, sign(exp)) && Number(exp) > Date.now());
}

export async function checkCredentials(email: string | undefined, password: string) {
  if (supabaseAuthEnabled()) {
    const allowed = process.env.ADMIN_EMAILS!.split(",").map((e) => e.trim().toLowerCase());
    if (!email || !allowed.includes(email.toLowerCase())) return false;
    const res = await fetch(`${process.env.SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { apikey: process.env.SUPABASE_ANON_KEY!, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      signal: AbortSignal.timeout(10_000),
    });
    return res.ok;
  }
  return equal(password, process.env.ADMIN_PASSWORD!);
}
