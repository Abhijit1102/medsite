"use client";
import { MessageSquareText, Send, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { MarkdownMessage } from "@/components/ai/markdown-message";

interface Message { role: "user" | "assistant"; content: string }
interface Props { siteKey: string; provider: string | null }

const SUGGESTIONS = [
  "What services and fees are listed on my website?",
  "Draft a friendly appointment reminder.",
  "How could I make my practice profile clearer?",
];

export function PracticeAssistant({ siteKey, provider }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [messages, busy, error]);

  async function send(content: string) {
    const question = content.trim();
    if (!question || busy || !provider) return;
    const history: Message[] = [...messages, { role: "user", content: question }];
    setMessages(history);
    setInput("");
    setBusy(true);
    setError("");

    try {
      const res = await fetch("/api/admin/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteSlug: siteKey.replace("/", "--"),
          messages: history.slice(-11).map(({ role, content }) => ({ role, content: content.slice(0, 3000) })),
        }),
      });
      if (!res.ok || !res.body) throw new Error((await res.json().catch(() => null))?.error || "The assistant is unavailable.");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let answer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        setMessages([...history, { role: "assistant", content: answer }]);
      }
    } catch (err) {
      setMessages(messages);
      setInput(question);
      setError((err as Error).message || "The assistant is unavailable. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    void send(input);
  }

  return (
    <section aria-label="Practice AI assistant" className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
      <header className="flex items-center gap-3 border-b border-line p-4 sm:p-5">
        <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand"><Sparkles aria-hidden className="size-5" /></span>
        <div className="mr-auto">
          <h2 className="font-semibold">Practice AI assistant</h2>
          <p className="text-xs text-muted-foreground">{provider ? `${provider} · Practice information only` : "AI provider not configured"}</p>
        </div>
        <MessageSquareText aria-hidden className="size-5 text-muted-foreground" />
      </header>

      <div className="max-h-[28rem] min-h-72 space-y-3 overflow-y-auto p-4 sm:p-5" aria-live="polite">
        <p className="mr-8 rounded-2xl bg-brand-soft p-3 text-sm">
          Hi! I can help with your website, practice information, appointment workflows, and administrative message drafts. I can&apos;t provide medical advice. Please don&apos;t share identifiable patient information or clinical records.
        </p>
        {messages.map((message, index) => (
          <div key={index} className={message.role === "user" ? "ml-8 rounded-2xl bg-brand p-3 text-sm text-brand-fg" : "mr-8 rounded-2xl bg-brand-soft p-3 text-sm"}>
            {message.role === "user" ? (
              <p className="whitespace-pre-wrap break-words">{message.content}</p>
            ) : (
              <MarkdownMessage content={message.content} />
            )}
          </div>
        ))}
        {busy && messages.at(-1)?.role === "user" && <p className="text-sm text-muted-foreground">Thinking…</p>}
        {error && <p role="alert" className="rounded-lg bg-green-50 p-3 text-sm text-green-800 dark:bg-green-950/60 dark:text-green-100">{error}</p>}
        {!messages.length && provider && (
          <div className="flex flex-wrap gap-2 pt-1">
            {SUGGESTIONS.map((suggestion) => (
              <button key={suggestion} type="button" disabled={busy} onClick={() => void send(suggestion)}
                className="rounded-full border border-line px-3 py-2 text-left text-xs text-muted-foreground hover:border-brand hover:text-brand disabled:opacity-50">
                {suggestion}
              </button>
            ))}
          </div>
        )}
        <div ref={end} />
      </div>

      {!provider && <p role="status" className="border-t border-line bg-green-50 px-4 py-3 text-sm text-green-950 dark:bg-green-950/50 dark:text-green-100">Configure an AI provider in the server environment to start a conversation.</p>}
      <form onSubmit={submit} className="flex gap-2 border-t border-line p-3 sm:p-4">
        <Input aria-label="Message the practice assistant" value={input} onChange={(e) => setInput(e.target.value)} maxLength={600}
          placeholder="Ask about your practice…" disabled={!provider || busy} />
        <Button type="submit" aria-label="Send message" disabled={!provider || busy || !input.trim()} className="px-3"><Send aria-hidden /></Button>
      </form>
    </section>
  );
}
