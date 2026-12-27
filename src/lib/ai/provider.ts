import "server-only";

export interface ChatMessage { role: "user" | "assistant"; content: string }
interface Request { system: string; messages: ChatMessage[] }

export function configuredProvider(): "gemini" | "openai" | null {
  if (process.env.AI_PROVIDER === "openai") return process.env.OPENAI_API_KEY && process.env.OPENAI_MODEL ? "openai" : null;
  return process.env.GEMINI_API_KEY ? "gemini" : null;
}

function buildRequest(provider: "gemini" | "openai", { system, messages }: Request): [string, RequestInit] {
  if (provider === "openai") {
    const baseUrl = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, "");
    return [`${baseUrl}/chat/completions`, {
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({ model: process.env.OPENAI_MODEL, stream: true, messages: [{ role: "system", content: system }, ...messages] }),
    }];
  }
  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  return [`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, {
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY! },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
      generationConfig: { maxOutputTokens: 2048 },
    }),
  }];
}

/* eslint-disable @typescript-eslint/no-explicit-any */
const extract = {
  gemini: (j: any): string => j.candidates?.[0]?.content?.parts?.filter((p: any) => !p.thought).map((p: any) => p.text ?? "").join("") ?? "",
  openai: (j: any): string => j.choices?.[0]?.delta?.content ?? "",
};

/** Yields text chunks from the provider's server-sent events. Throws on any failure. */
export async function* streamText(request: Request): AsyncGenerator<string> {
  const provider = configuredProvider();
  if (!provider) throw new Error("No AI provider configured");
  const [url, init] = buildRequest(provider, request);
  const res = await fetch(url, { ...init, method: "POST", cache: "no-store", signal: AbortSignal.timeout(30_000) });
  if (!res.ok || !res.body) throw new Error(`${provider} returned ${res.status}`);

  const decoder = new TextDecoder();
  let buffer = "";
  for await (const chunk of res.body as unknown as AsyncIterable<Uint8Array>) {
    buffer += decoder.decode(chunk, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop()!;
    for (const line of lines) {
      const data = line.startsWith("data:") ? line.slice(5).trim() : "";
      if (!data || data === "[DONE]") continue;
      const text = extract[provider](JSON.parse(data));
      if (text) yield text;
    }
  }
}
