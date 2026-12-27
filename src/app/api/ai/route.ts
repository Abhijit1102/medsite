import { clinicAssistant } from "@/lib/ai/clinic-assistant";
import { doctorAssistant } from "@/lib/ai/doctor-assistant";
import { fallbackAnswer } from "@/lib/ai/fallback";
import { hospitalAssistant } from "@/lib/ai/hospital-assistant";
import { configuredProvider, streamText } from "@/lib/ai/provider";
import { guard, redact } from "@/lib/ai/safety";
import { telemedicineAssistant } from "@/lib/ai/telemedicine-assistant";
import { getSiteByKey } from "@/lib/db";
import { fail, parseBody } from "@/lib/utils/http";
import { chatSchema } from "@/lib/validation/schemas";

const assistants = { doctor: doctorAssistant, clinic: clinicAssistant, hospital: hospitalAssistant, telemedicine: telemedicineAssistant };

const reply = (body: BodyInit, mode: "safety" | "ai" | "basic") =>
  new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Assistant-Mode": mode } });

export async function POST(req: Request) {
  const { data, error } = await parseBody(req, chatSchema, { bucket: "ai", limit: 12, maxBytes: 45_000 });
  if (error) return error;
  const site = await getSiteByKey(data.siteSlug);
  if (!site || !site.ai.enabled) return fail("The assistant is not available.", 404);

  const question = data.messages[data.messages.length - 1].content;
  const blocked = guard(question, site);
  if (blocked) return reply(blocked, "safety");
  if (!configuredProvider()) return reply(fallbackAnswer(question, site), "basic");

  const { system } = assistants[site.kind](site);
  const stream = streamText({ system, messages: data.messages.map((m) => ({ role: m.role, content: redact(m.content) })) });

  // Wait for the first chunk so that provider failures fall back cleanly.
  let first: IteratorResult<string>;
  try {
    first = await stream.next();
    if (first.done) throw new Error("Empty response");
  } catch (e) {
    console.error("AI provider failed:", (e as Error).message); // never log message content
    return reply(fallbackAnswer(question, site), "basic");
  }

  const encoder = new TextEncoder();
  return reply(new ReadableStream({
    start(c) { c.enqueue(encoder.encode(first.value!)); },
    async pull(c) {
      try {
        const next = await stream.next();
        if (next.done) c.close();
        else c.enqueue(encoder.encode(next.value));
      } catch {
        c.enqueue(encoder.encode("\n\n[The reply was interrupted. Please try again or contact us.]"));
        c.close();
      }
    },
    async cancel() { await stream.return(undefined); },
  }), "ai");
}
