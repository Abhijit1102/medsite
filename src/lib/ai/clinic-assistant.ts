import type { Site } from "@/types/site";
import { systemPrompt } from "./prompts";
export const clinicAssistant = (site: Site) => ({ system: systemPrompt("clinic", site) });
