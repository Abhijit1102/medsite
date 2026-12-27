import type { Site } from "@/types/site";
import { systemPrompt } from "./prompts";
export const telemedicineAssistant = (site: Site) => ({ system: systemPrompt("telemedicine", site) });
