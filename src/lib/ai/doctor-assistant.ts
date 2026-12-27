import type { Site } from "@/types/site";
import { systemPrompt } from "./prompts";
export const doctorAssistant = (site: Site) => ({ system: systemPrompt("doctor", site) });
