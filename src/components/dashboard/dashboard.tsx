"use client";
import { ExternalLink } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { cn } from "@/lib/utils/cn";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import type { Appointment, Message } from "@/types/appointment";
import type { Site } from "@/types/site";
import { Appointments } from "./appointments";
import { Overview } from "./overview";
import { PracticeAssistant } from "./practice-assistant";
import { SiteEditor } from "./site-editor";

const TABS = ["Overview", "Appointments", "Messages", "Profile", "Services & fees", "Availability", "AI assistant", "All content"] as const;
export type Tab = (typeof TABS)[number];

interface Props {
  site: Site; sites: { key: string; name: string }[]; preview: string;
  appointments: Appointment[]; messages: Message[]; events: Record<string, number>;
  storage: string; ai: string | null; today: string; isSamplePreview: boolean;
}

export function Dashboard({ site, sites, preview, appointments, messages, events, storage, ai, today, isSamplePreview }: Props) {
  const [tab, setTab] = useState<Tab>("Overview");
  const router = useRouter();
  const currentKey = `${site.kind}/${site.slug}`;
  async function signOut() {
    await fetch("/api/admin/login", { method: "DELETE" });
    window.location.assign("/dashboard/login");
  }
  return (
    <div className="min-h-screen bg-page">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
        <header className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surface p-5 shadow-sm sm:px-6">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-brand text-brand-fg shadow-sm">
            <img src="/dashboard/icon.svg" alt="" aria-hidden="true" className="size-12 rounded-2xl" />
          </span>
          <div className="mr-auto min-w-48">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">Practice workspace</p>
            <h1 className="mt-1 text-2xl font-semibold">Dashboard</h1>
            <p className="mt-0.5 text-sm text-muted-foreground">{site.name}</p>
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <Select aria-label="Website" className="min-w-0 flex-1 sm:w-72" value={currentKey} onChange={(e) => router.push(`/dashboard?site=${encodeURIComponent(e.target.value)}`)}>
              {sites.map((s) => <option key={s.key} value={s.key}>{s.name}</option>)}
            </Select>
            <a href={preview} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-card border border-line bg-surface px-4 text-sm font-medium hover:bg-brand-soft">
              View site <ExternalLink className="size-4" aria-hidden />
            </a>
            <ThemeToggle inline />
            <Button variant="outline" className="h-11" onClick={signOut}>Sign out</Button>
          </div>
        </header>
      {storage !== "supabase" && (
        <p className="mt-4 rounded-xl border border-green-200 bg-green-50 p-3.5 text-sm text-green-950 dark:border-green-900 dark:bg-green-950/50 dark:text-green-100">
          {storage === "file" ? "Demo storage: data is saved in a local file." : "Temporary storage: data is lost when the server restarts."} Connect Supabase before taking real patient bookings.
        </p>
      )}
      {isSamplePreview && (
        <p role="status" className="mt-4 rounded-xl border border-brand/20 bg-brand-soft p-3.5 text-sm text-brand">
          Sample dashboard preview: fictional appointments and placeholder metrics are not saved. Preview status changes use the configured storage and do not create or affect real bookings.
        </p>
      )}
      <nav aria-label="Dashboard sections" className="mt-5 flex gap-1 overflow-x-auto rounded-xl border border-line bg-surface p-1.5 shadow-sm">
        {TABS.map((t) => (
          <button key={t} aria-current={tab === t ? "page" : undefined} onClick={() => setTab(t)}
            className={cn("whitespace-nowrap rounded-lg px-3.5 py-2.5 text-sm transition", tab === t ? "bg-brand-soft font-semibold text-brand shadow-sm" : "text-muted-foreground hover:bg-page hover:text-ink")}>{t}</button>
        ))}
      </nav>
      <div className="py-6">
        {tab === "Overview" && <Overview
          appointments={appointments}
          messages={messages}
          events={events}
          today={today}
          timeZone={site.timezone}
          onViewAppointments={() => setTab("Appointments")}
        />}
        {tab === "Appointments" && <Appointments
          site={site}
          appointments={appointments}
          apiEndpoint={isSamplePreview ? "/api/admin/demo-appointments" : undefined}
          apiSiteKey={isSamplePreview ? currentKey.replace("/", "--") : undefined}
          samplePreview={isSamplePreview}
        />}
        {tab === "Messages" && (messages.length === 0 ? <p className="text-muted-foreground">No messages yet.</p> : (
          <ul className="space-y-3">
            {[...messages].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((m) => (
              <li key={m.id} className="rounded-lg border border-line bg-surface p-4">
                <p className="font-medium">{m.name} · {m.contact} {m.source === "ai-escalation" && <span className="ml-2 rounded-full bg-brand-soft px-2 py-0.5 text-xs">From AI assistant</span>}</p>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm">{m.body}</p>
                <p className="mt-1 text-xs text-muted-foreground">{new Date(m.createdAt).toLocaleString("en-IN", { timeZone: site.timezone })}</p>
              </li>
            ))}
          </ul>
        ))}
        {tab === "AI assistant" && (
          <div className="mb-6 space-y-4">
            <p className="text-sm text-muted-foreground">API keys are set in environment variables, never here. The staff assistant is separate from the chatbot shown to website visitors.</p>
            <PracticeAssistant siteKey={currentKey} provider={ai} />
          </div>
        )}
        <SiteEditor site={site} tab={tab} />
      </div>
      </div>
    </div>
  );
}
