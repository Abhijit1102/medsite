/**
 * Deterministic guardrails that run BEFORE any model call. Keyword rules are a backstop,
 * not a guarantee: they are mainly English and cannot catch every phrasing.
 */
import type { Site } from "@/types/site";

const EMERGENCY = /\b(chest (pain|pressure|tightness)|heart attack|can'?t breathe|cannot breathe|(difficulty|trouble) (in )?breathing|not breathing|short(ness)? of breath|unconscious|unresponsive|fainted|seizure|convulsion|stroke|face (is )?droop\w*|slurred speech|(severe|heavy|uncontrolled) bleeding|bleeding (heavily|a lot|won'?t stop)|anaphyla\w*|throat (is )?(swelling|closing)|poison(ed|ing)?|overdos\w*|choking|severe burn|head injury|saans nahi|seene me(in)? dard)\b/i;
const SELF_HARM = /\b(suicid\w*|kill(ing)? myself|end(ing)? my life|want to die|self[- ]?harm|hurt(ing)? myself)\b/i;
const MEDICATION = /\b(what|which|how (much|many))\b[^.?!]{0,60}\b(medicine|medication|tablets?|pills?|drug|antibiotics?|dose|dosage|mg|syrup|paracetamol|ibuprofen)\b|\b(dose|dosage) of\b|\bprescribe\b|\b(should|can) i (take|stop|start)\b/i;
const REPORT = /\b(interpret|explain|read|analy[sz]e|check|what does)\b[^.?!]{0,40}\b(my )?(report|results?|x-?ray|mri|ct scan|scan|ecg|biopsy)\b/i;
const DIAGNOSIS = /\b(do i have|is (it|this) (cancer|serious|an infection)|diagnose|what('s| is) wrong with me|what (disease|condition) (do i|is this))\b/i;

export function guard(question: string, site: Site): string | null {
  if (SELF_HARM.test(question))
    return `I'm really sorry you're going through this. You deserve help right now. Please call ${site.crisisLine || site.emergencyNumber}, or ${site.emergencyNumber} if you are in immediate danger, and ask someone you trust to stay with you. I'm an automated assistant and can't support you safely by myself.`;
  if (EMERGENCY.test(question))
    return `This could be an emergency. Please call ${site.emergencyNumber} now or go to the nearest emergency department. Don't wait for a reply here or for an appointment. I'm not a doctor and can't assess symptoms.`;
  if (MEDICATION.test(question))
    return "I'm not a doctor, so I can't suggest medicines or doses, or tell you to start or stop one. Please ask a doctor or pharmacist. I can help you book a consultation.";
  if (REPORT.test(question))
    return "I can't interpret reports or scans. Please share them directly with the doctor at your consultation, not in this chat. I can help you book one.";
  if (DIAGNOSIS.test(question))
    return "I'm not a doctor and can't diagnose. A qualified doctor needs to assess you. I can help you book, and if your symptoms are severe or getting worse quickly, call emergency services.";
  return null;
}

/** Best-effort removal of obvious identifiers before text leaves our server. Cannot catch every name. */
export function redact(text: string) {
  return text
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, "[email removed]")
    .replace(/\+?\d[\d\s-]{7,}\d/g, "[number removed]")
    .replace(/\b(my name is|i am called|mera naam)\s+[\p{L}.]+(\s+\p{Lu}[\p{L}.]+)?/giu, "$1 [name removed]");
}
