/** Rule-based answers used when no AI key is set or the provider fails. */
import { money, weeklyHours } from "@/lib/utils/format";
import type { Site } from "@/types/site";

const words = (s: string) => new Set(s.toLowerCase().match(/[a-z]{4,}/g)?.filter((w) => !["what", "when", "where", "does", "your", "have", "with", "that", "this", "from", "need"].includes(w)) ?? []);

export function fallbackAnswer(question: string, site: Site) {
  const q = question.toLowerCase();
  const asked = words(q);
  const best = site.ai.knowledge
    .map((k) => ({ k, score: [...words(k.question)].filter((w) => asked.has(w)).length }))
    .sort((a, b) => b.score - a.score)[0];
  if (best && best.score >= 2) return best.k.answer;

  if (/fee|cost|price|charge|how much/.test(q))
    return site.practitioners.map((p) => `**${p.name}**\n${p.consultationTypes.map((c) => `- ${c.label}: ${money(c.fee, site.currency)}`).join("\n")}`).join("\n\n");
  if (/hour|timing|open|close|available|when/.test(q))
    return site.practitioners.map((p) => `${p.name}:\n${weeklyHours(p.availability).map((h) => `${h.day} ${h.hours}`).join("\n")}`).join("\n\n");
  if (/book|appointment|slot|schedule/.test(q))
    return "Use the booking form on this page: choose a consultation type, date and time, then add your name and phone number. Your request stays Pending until staff confirm it.";
  if (/where|address|location|direction|map/.test(q)) return site.address;
  if (/contact|phone|call|whatsapp|email|human|staff|person/.test(q))
    return `Phone: ${site.phone}\nWhatsApp: ${site.whatsapp}\nEmail: ${site.email}`;
  const dept = site.departments.find((d) => d.keywords.some((k) => new RegExp(`\\b${k.replace(/[^\w ]/g, "")}`, "i").test(q)));
  if (dept) return `The ${dept.name} department may be the right place to start: ${dept.description} This is not a medical assessment. The front desk can confirm.`;
  if (/department|specialist/.test(q) && site.departments.length) return `Our departments: ${site.departments.map((d) => d.name).join(", ")}.`;
  if (/service|treat|offer/.test(q)) return `**Services**\n${site.services.map((s) => `- ${s.name}: ${s.description}`).join("\n")}`;
  if (best && best.score === 1) return best.k.answer;
  return "I don't have an answer to that. Please use “Contact a person” below so the team can help you.";
}
