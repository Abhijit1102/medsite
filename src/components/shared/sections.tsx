import { MapPin } from "lucide-react";
import { BookingForm } from "@/components/booking/booking-form";
import { apiKeyOf } from "@/lib/site-utils";
import { cn } from "@/lib/utils/cn";
import { weeklyHours } from "@/lib/utils/format";
import type { Practitioner } from "@/types/doctor";
import type { Site } from "@/types/site";
import { Card } from "@/components/ui/card";
import { ContactForm } from "./contact-form";
import { CtaRow } from "./cta";
import { Portrait } from "./portrait";

export { Portrait } from "./portrait";

export function Section({ id, title, intro, badge, className, containerClassName, children }: { id: string; title: string; intro?: string; badge?: React.ReactNode; className?: string; containerClassName?: string; children: React.ReactNode }) {
  return (
    <section id={id} className={cn("py-14 md:py-20", className)}>
      <div className={cn("mx-auto max-w-6xl px-5", containerClassName)}>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-2xl font-semibold md:text-3xl">{title}</h2>
          {badge}
        </div>
        {intro && <p className="mt-2 max-w-2xl text-muted-foreground">{intro}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

export function Hours({ person }: { person: Practitioner }) {
  return (
    <dl className="divide-y divide-line text-sm">
      {weeklyHours(person.availability).map((h) => (
        <div key={h.day} className="flex justify-between gap-4 py-2"><dt className="font-medium">{h.day}</dt><dd className="text-right text-muted-foreground">{h.hours}</dd></div>
      ))}
    </dl>
  );
}

export function Testimonials({ site }: { site: Site }) {
  if (!site.showTestimonials || !site.testimonials.length) return null;
  return (
    <Section id="testimonials" title="Patient feedback" intro="Sample content, not from real patients. Publish only feedback you have verified and are legally permitted to show.">
      <div className="grid gap-4 md:grid-cols-2">
        {site.testimonials.map((t, i) => (
          <Card key={i}><span className="text-xs font-semibold text-green-800 dark:text-green-300">SAMPLE</span><p className="mt-2">{t.text}</p><p className="mt-3 text-sm text-muted-foreground">{t.name}</p></Card>
        ))}
      </div>
    </Section>
  );
}

export function MapEmbed({ site }: { site: Site }) {
  return (
    <div>
      <p className="flex gap-2 text-sm"><MapPin className="size-5 shrink-0 text-brand" aria-hidden />{site.address}</p>
      {site.mapQuery && (
        <iframe title={`Map: ${site.name}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="mt-4 h-72 w-full rounded-card border border-line"
          src={`https://www.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&output=embed`} />
      )}
    </div>
  );
}

export function BookingSection({ site, title = "Book an appointment", intro, practitionerId }: { site: Site; title?: string; intro?: string; practitionerId?: string }) {
  return (
    <Section id="book" title={title} intro={intro ?? "Send a request and the team will confirm it."} containerClassName="max-w-3xl">
      <Card className="mx-auto w-full max-w-3xl md:p-8">
        <BookingForm siteKey={apiKeyOf(site)} currency={site.currency} timezone={site.timezone} withIntake={site.kind === "telemedicine"} initialPractitionerId={practitionerId}
          practitioners={site.practitioners.map(({ id, name, specialty, consultationTypes, availability, slotMinutes }) => ({ id, name, specialty, consultationTypes, availability, slotMinutes }))} />
      </Card>
    </Section>
  );
}

export function ContactSection({ site }: { site: Site }) {
  return (
    <Section id="contact" title="Contact us">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="space-y-5">
          <p className="text-muted-foreground">{site.phone}<br />{site.email}</p>
          <CtaRow site={site} />
          <MapEmbed site={site} />
        </div>
        <Card><ContactForm siteKey={apiKeyOf(site)} /></Card>
      </div>
    </Section>
  );
}
