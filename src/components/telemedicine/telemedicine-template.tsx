import { CalendarClock, ClipboardList, Lock, Repeat, Video } from "lucide-react";
import { SiteShell } from "@/components/shared/chrome";
import { CtaRow } from "@/components/shared/cta";
import { BookingSection, ContactSection, Hours, Portrait, Section, Testimonials } from "@/components/shared/sections";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { sitePath } from "@/lib/site-utils";
import { money } from "@/lib/utils/format";
import type { Site } from "@/types/site";
import Link from "next/link";

const STEPS = [
  [CalendarClock, "Pick a slot", "Choose a consultation type and time."],
  [ClipboardList, "Share basics", "Fill in a short intake with your booking."],
  [Video, "Join by video", "The team sends your joining details after confirming."],
  [Repeat, "Follow up", "Book a follow-up visit when the doctor advises."],
] as const;

export function TelemedicineTemplate({ site }: { site: Site }) {
  const doc = site.practitioners[0];
  const profilePath = sitePath(site);
  const bookingHref = `${profilePath}/book`;
  return (
    <SiteShell site={site} bookingHref={bookingHref} nav={[
      ["Overview", "profile"], ["Expertise", `${profilePath}/expertise`], ["Credentials", `${profilePath}/credentials`],
      ["Research", `${profilePath}/publications`], ["Case studies", `${profilePath}/case-studies`],
      ["How it works", "how"], ["Services", "services"], ["Book online", bookingHref],
    ]}>
      <section className="bg-[radial-gradient(circle_at_80%_10%,#22c55e_0%,#14532d_62%,#07140b_100%)] text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 md:grid-cols-2 md:py-24">
          <div>
            <p className="inline-block rounded-full bg-white/10 px-4 py-1 text-sm">Online consultations · {doc.specialty}</p>
            <h1 className="mt-5 text-4xl font-bold tracking-tight md:text-5xl">{site.tagline}</h1>
            <p className="mt-4 text-lg text-white/80">{site.name} · {doc.qualifications} · {doc.experienceYears} years</p>
            <p className="text-sm text-white/70">Registration: {doc.registration}</p>
            <CtaRow site={site} bookingHref={bookingHref} className="mt-8 [&>a:not(:first-child)]:border-white/30 [&>a:not(:first-child)]:bg-white/10 [&>a:not(:first-child)]:text-white" />
          </div>
          {/* Video consultation placeholder */}
          <div className="rounded-3xl border border-white/15 bg-white/5 p-3 shadow-2xl">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl">
              <Portrait person={doc} className="size-full object-contain" />
              <span className="absolute bottom-3 left-3 rounded-full bg-ink/80 px-3 py-1 text-xs">Video preview · not a live call</span>
            </div>
            <p className="flex items-center gap-2 px-2 pt-3 text-sm text-white/80"><Video className="size-4" aria-hidden />Video integration placeholder</p>
          </div>
        </div>
      </section>

      <Section id="how" title="How it works">
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([Icon, title, text], i) => (
            <li key={title}><Card className="h-full"><Icon className="size-7 text-brand" aria-hidden /><h3 className="mt-3 font-semibold">{i + 1}. {title}</h3><p className="mt-1 text-sm text-muted-foreground">{text}</p></Card></li>
          ))}
        </ol>
      </Section>

      <Section id="about" title="Meet your doctor" className="bg-surface"><p className="max-w-3xl text-lg text-muted-foreground">{site.about}</p></Section>

      <Section id="profile" title="Explore the doctor profile" intro="Review the sample profile sections. Demo credentials and clinical examples are fictional.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Expertise", "Specialties and skills", "expertise"],
            ["Credentials", "Education, certifications and experience", "credentials"],
            ["Research", "Publications and academic work", "publications"],
            ["Case studies", "Illustrative consultation journeys", "case-studies"],
          ].map(([title, description, slug]) => (
            <Link key={slug} href={`${profilePath}/${slug}`} className="rounded-card border border-line bg-surface p-5 transition hover:border-brand hover:shadow-sm">
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            </Link>
          ))}
        </div>
      </Section>

      <Section id="services" title="Online consultation services">
        <div className="grid gap-4 sm:grid-cols-2">
          {site.services.map((s) => <Card key={s.name}><h3 className="font-semibold">{s.name}</h3><p className="mt-1 text-sm text-muted-foreground">{s.description}</p></Card>)}
        </div>
      </Section>

      <Section id="pricing" title="Consultation pricing" className="bg-surface">
        <div className="grid gap-4 md:grid-cols-3">
          {doc.consultationTypes.map((c) => (
            <Card key={c.id} className="text-center"><h3 className="font-semibold">{c.label}</h3><p className="my-3 text-4xl font-bold text-brand">{money(c.fee, site.currency)}</p><p className="text-sm text-muted-foreground">{doc.slotMinutes} minute slot</p><a href="#book" className={buttonVariants({ variant: "outline", size: "sm" }) + " mt-4"}>Choose a time</a></Card>
          ))}
          <Card><h3 className="mb-2 font-semibold">Weekly availability</h3><Hours person={doc} /></Card>
        </div>
      </Section>

      <BookingSection site={site} title="Book online" intro="See available slots, then tell us the basics. Follow-up visits are booked here too." />

      <Section id="messaging" title="Secure patient communication" className="bg-brand-soft">
        <Card className="flex max-w-3xl gap-4">
          <Lock className="size-6 shrink-0 text-brand" aria-hidden />
          <p className="text-sm"><strong>Not enabled yet.</strong> This space is reserved for an authenticated, encrypted patient messaging service. Until one is connected, please don&apos;t send reports or photos through this website, chat or WhatsApp.</p>
        </Card>
      </Section>

      <Testimonials site={site} />
      <ContactSection site={site} />
    </SiteShell>
  );
}
