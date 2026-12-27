import type { Site } from "@/types/site";
import { systemPrompt } from "./prompts";

export const hospitalAssistant = (site: Site) => ({ system: systemPrompt("hospital", site) });
