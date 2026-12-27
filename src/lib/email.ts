import "server-only";

/** Optional Resend notification. Never throws: a failed email must not fail a booking. */
export async function notify(subject: string, text: string) {
  const { RESEND_API_KEY, NOTIFY_FROM_EMAIL, NOTIFY_TO_EMAIL } = process.env;
  if (!RESEND_API_KEY || !NOTIFY_FROM_EMAIL || !NOTIFY_TO_EMAIL) return;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: NOTIFY_FROM_EMAIL, to: [NOTIFY_TO_EMAIL], subject, text }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error("Email notification failed with status", res.status);
  } catch (e) {
    console.error("Email notification failed:", (e as Error).message);
  }
}
