import { Activity, ArrowRight, Building2, CalendarCheck, HeartPulse, ShieldCheck, UserRound, Video } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getSites, sitePath } from "@/lib/db";
import { cn } from "@/lib/utils/cn";
import type { SiteKind } from "@/types/site";

export const dynamic = "force-dynamic";

const EXPERIENCES: Record<SiteKind, { icon: typeof UserRound; title: string; text: string }> = {
  doctor: { icon: UserRound, title: "Doctor Personal Website", text: "A personal brand site for individual practitioners, with booking and a patient assistant." },
  clinic: { icon: Building2, title: "Clinic Website", text: "A welcoming clinic experience with searchable specialties, doctor booking and an AI receptionist." },
  hospital: { icon: HeartPulse, title: "Hospital Website", text: "A multi-specialty experience with doctor profiles, patient resources and emergency-first guidance." },
  telemedicine: { icon: Video, title: "Virtual Care Website", text: "Online consultation scheduling, patient intake and a safety-minded information assistant." },
};

export default async function Home() {
  const sites = await getSites();
  if (process.env.PRIMARY_SITE && sites[0]) redirect(sitePath(sites[0]));
  return (
    <main className="min-h-screen">
      <header className="mx-auto flex max-w-7xl items-center gap-4 px-5 py-5">
        <Link href="/" className="mr-auto flex items-center gap-2 font-semibold tracking-tight"><span className="flex size-9 items-center justify-center rounded-xl bg-brand text-brand-fg"><Activity className="size-5" aria-hidden /></span>MedSite</Link>
        <a href="#experiences" className="hidden text-sm text-muted-foreground hover:text-ink sm:block">Explore websites</a>
        <Link href="/dashboard" className="text-sm font-medium text-brand">Staff sign-in</Link>
        <ThemeToggle inline />
      </header>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 pt-8 md:grid-cols-[1.1fr_0.9fr] md:pb-24 md:pt-16">
        <div>
          <Badge variant="outline" className="border-line bg-surface px-3 py-1.5 text-sm text-muted-foreground"><span className="size-2 rounded-full bg-green-500" aria-hidden />Healthcare websites, thoughtfully designed</Badge>
          <h1 className="mt-6 max-w-3xl text-4xl font-semibold leading-tight tracking-tight md:text-6xl">A more reassuring first step into care.</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">Premium, configurable websites for doctors, clinics and hospitals—bringing trusted information, appointment requests and helpful patient guidance together.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#experiences" className={buttonVariants({ size: "lg" })}>Explore the demos <ArrowRight aria-hidden /></a>
            <Link href="/clinic" className={cn(buttonVariants({ size: "lg", variant: "outline" }))}>Browse clinics</Link>
          </div>
          <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-2"><CalendarCheck className="size-4 text-brand" aria-hidden />Real availability checks</span>
            <span className="flex items-center gap-2"><ShieldCheck className="size-4 text-brand" aria-hidden />Safety-minded AI</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-lg">
          <div className="absolute -inset-4 rounded-[2rem] bg-[radial-gradient(ellipse_at_top_right,#d9fce3,transparent_65%)]" aria-hidden />
          <div className="relative rounded-3xl border border-line bg-surface p-5 shadow-xl shadow-green-950/5 sm:p-7">
            <div className="flex items-center gap-3 border-b border-line pb-5">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand"><HeartPulse className="size-6" aria-hidden /></div>
              <div><p className="font-semibold">Care that feels connected</p><p className="text-sm text-muted-foreground">One clear path from discovery to visit</p></div>
            </div>
            <div className="mt-5 space-y-3">
              {[
                ["Find the right care", "Services, specialties and doctor profiles"],
                ["Choose a real time", "Availability from each care team's schedule"],
                ["Get helpful guidance", "Answers grounded in approved practice information"],
              ].map(([title, text], i) => (
                <div key={title} className="flex gap-3 rounded-2xl bg-page p-4">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-sm font-semibold text-brand shadow-sm">{String(i + 1).padStart(2, "0")}</span>
                  <div><p className="font-medium">{title}</p><p className="mt-1 text-sm text-muted-foreground">{text}</p></div>
                </div>
              ))}
            </div>
            <p className="mt-4 rounded-xl bg-green-50 px-4 py-3 text-xs leading-relaxed text-green-950 dark:bg-green-950/50 dark:text-green-100">Digital guidance supports your care journey—it never diagnoses or replaces a qualified professional.</p>
          </div>
        </div>
      </section>

      <section id="experiences" className="border-y border-line bg-surface">
        <div className="mx-auto max-w-7xl px-5 py-14 md:py-20">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div><p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand">Choose an experience</p><h2 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">Made for the way you practice.</h2></div>
            <p className="max-w-md text-muted-foreground">Each demo has its own visual identity and content, built on shared, configurable foundations.</p>
          </div>
          {sites.length > 0 ? (
            <div className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {sites.map((site) => {
                const { icon: Icon, title, text } = EXPERIENCES[site.kind];
                return (
                  <Link key={sitePath(site)} href={sitePath(site)} className="group flex min-h-60 flex-col rounded-2xl border border-line bg-page p-5 transition duration-200 hover:-translate-y-1 hover:border-brand/30 hover:bg-white dark:hover:bg-green-950 hover:shadow-lg">
                    <div className="flex items-center justify-between">
                      <span className="flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand"><Icon className="size-5" aria-hidden /></span>
                      <ArrowRight className="size-4 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-brand" aria-hidden />
                    </div>
                    <h3 className="mt-6 text-lg font-semibold">{title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
                    <span className="mt-auto pt-5 text-sm font-medium text-brand">{site.name}</span>
                  </Link>
                );
              })}
            </div>
          ) : <p className="mt-9 rounded-2xl border border-line bg-page p-6 text-muted-foreground">No website demos are currently available. Add a site in the project configuration to get started.</p>}
          <p className="mt-7 text-sm text-muted-foreground">Demo content is fictional. <Link href="/dashboard" className="font-medium text-brand underline underline-offset-4">Open the dashboard</Link></p>
        </div>
      </section>

      <footer className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-sm text-muted-foreground">
        <span>MedSite · Healthcare, with care.</span><span>Patient-facing AI is informational, never diagnostic.</span>
      </footer>
    </main>
  );
}
