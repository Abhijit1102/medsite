"use client";
import { MessageSquareText, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ContactForm } from "@/components/shared/contact-form";
import { track } from "@/components/shared/track";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { telHref, waHref } from "@/lib/utils/format";
import { MarkdownMessage } from "@/components/ai/markdown-message";

interface Msg { role: "user" | "assistant"; content: string; mode?: string }
interface Props { siteKey: string; title: string; greeting: string; phone: string; whatsapp: string; emergencyNumber: string }

export function ChatWidget({ siteKey, title, greeting, phone, whatsapp, emergencyNumber }: Props) {
  const [open, setOpen] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [human, setHuman] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [messages, busy, error]);
  const lastQuestion = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const content = input.trim();
    if (!content || busy) return;
    const history: Msg[] = [...messages, { role: "user", content }];
    setMessages(history); setInput(""); setBusy(true); setError("");
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        body: JSON.stringify({ siteSlug: siteKey, consent: true, messages: history.slice(-11).map(({ role, content }) => ({ role, content: content.slice(0, 3000) })) }),
      });
      if (!res.ok || !res.body) throw new Error((await res.json().catch(() => null))?.error);
      const mode = res.headers.get("x-assistant-mode") ?? undefined;
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let answer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        setMessages([...history, { role: "assistant", content: answer, mode }]);
      }
    } catch (err) {
      setMessages(messages); setInput(content);
      setError((err as Error).message || "The assistant is unavailable. Please call or message us.");
    } finally { setBusy(false); }
  }

  if (!open)
    return <Button onClick={() => setOpen(true)} className="fixed bottom-24 right-4 z-40 rounded-full shadow-lg md:bottom-6"><MessageSquareText aria-hidden />Ask {title === "AI receptionist" ? "reception" : "assistant"}</Button>;

  return (
    <div role="dialog" aria-label={title} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      className="fixed inset-x-2 bottom-2 z-50 flex h-[min(36rem,calc(100dvh-1rem))] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl sm:left-auto sm:right-4 sm:w-96">
      <div className="flex items-center gap-2 bg-brand px-4 py-3 text-brand-fg">
        <div className="mr-auto"><p className="font-semibold">{title}</p><p className="text-xs opacity-90">Automated. Not a doctor.</p></div>
        <button onClick={() => setOpen(false)} aria-label="Close assistant" className="rounded p-1"><X className="size-5" /></button>
      </div>
      <p className="bg-green-50 px-4 py-2 text-xs text-green-950 dark:bg-green-950/50 dark:text-green-100">Emergency? Call <a className="font-semibold underline" href={telHref(emergencyNumber)}>{emergencyNumber}</a>. Don&apos;t share names, numbers or reports here.</p>

      <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm" aria-live="polite">
        {human ? (
          <div className="space-y-4">
            <button className="underline" onClick={() => setHuman(false)}>← Back to chat</button>
            <p><a className="font-semibold underline" href={telHref(phone)}>Call {phone}</a> · <a className="font-semibold underline" href={waHref(whatsapp, "Hello, I have a question.")} target="_blank" rel="noreferrer" onClick={() => track(siteKey, "whatsapp_click")}>WhatsApp</a></p>
            <p className="text-muted-foreground">Or send your question to the staff:</p>
            <ContactForm siteKey={siteKey} source="ai-escalation" initialMessage={lastQuestion} />
          </div>
        ) : (
          <>
            <p className="mr-6 rounded-2xl bg-brand-soft p-3">{greeting}</p>
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "ml-8 rounded-2xl bg-brand p-3 text-brand-fg" : "mr-6 rounded-2xl bg-brand-soft p-3"}>
                {m.role === "user" ? (
                  <p className="whitespace-pre-wrap break-words">{m.content}</p>
                ) : (
                  <MarkdownMessage content={m.content} />
                )}
                {m.mode === "basic" && <p className="mt-1 text-xs text-muted-foreground">Basic mode: answered from practice information.</p>}
              </div>
            ))}
            {busy && messages.at(-1)?.role === "user" && <p className="text-muted-foreground">Typing…</p>}
            {error && <p role="alert" className="rounded-lg bg-green-50 p-3 text-green-800 dark:bg-green-950/60 dark:text-green-100">{error}</p>}
          </>
        )}
        <div ref={end} />
      </div>

      {!human && (
        <div className="border-t border-line p-3">
          {agreed ? (
            <form onSubmit={send} className="flex gap-2">
              <Input aria-label="Your question" value={input} onChange={(e) => setInput(e.target.value)} maxLength={600} placeholder="Ask about timings, fees…" />
              <Button type="submit" aria-label="Send" disabled={busy || !input.trim()} className="px-3"><Send aria-hidden /></Button>
            </form>
          ) : (
            <label className="flex gap-2 text-xs"><input type="checkbox" onChange={(e) => setAgreed(e.target.checked)} />I am 18 or older and agree that my messages may be processed by a third-party AI service.</label>
          )}
          <button onClick={() => setHuman(true)} className="mt-2 text-xs font-semibold text-brand underline">Contact a person</button>
        </div>
      )}
    </div>
  );
}
