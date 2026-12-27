import { Activity, Building2, Clock3, HeartPulse, Phone, ShieldCheck } from "lucide-react";
import { DoctorDirectory } from "@/components/clinic/doctor-directory";
import { SiteShell } from "@/components/shared/chrome";
import { CtaRow } from "@/components/shared/cta";
import { BookingSection, ContactSection, Hours, Section, Testimonials } from "@/components/shared/sections";
import { Card } from "@/components/ui/card";
import { telHref } from "@/lib/utils/format";
import type { Site } from "@/types/site";

export function HospitalTemplate({ site }: { site: Site }) {
  return (
    <SiteShell site={site} nav={[["About", "about"], ["Departments", "departments"], ["Doctors", "doctors"], ["Facilities", "facilities"], ["Hours", "hours"], ["Contact", "contact"]]}>
      <div className="bg-ink text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-5 py-2 text-sm">
          <span className="flex items-center gap-2 font-medium"><HeartPulse className="size-4 text-green-300" aria-hidden />Emergency? Call emergency services now.</span>
          <a href={telHref(site.emergencyNumber)} className="font-semibold underline underline-offset-4">Emergency: call {site.emergencyNumber}</a>
        </div>
      </div>

      <section className="bg-[linear-gradient(120deg,#064e3b_0%,#047857_62%,#15803d_100%)] text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 md:grid-cols-[1.2fr_0.8fr] md:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-sm"><ShieldCheck className="size-4" aria-hidden />Coordinated specialty care</p>
            <h1 className="mt-5 max-w-2xl text-4xl font-bold tracking-tight md:text-6xl">{site.name}</h1>
            <p className="mt-4 max-w-xl text-lg text-white/85">{site.tagline}</p>
            <CtaRow site={site} className="mt-8 [&>a:first-child]:bg-white [&>a:first-child]:text-brand [&>a:not(:first-child)]:border-white/30 [&>a:not(:first-child)]:bg-white/10 [&>a:not(:first-child)]:text-white" />
          </div>
          <Card className="border-white/15 bg-white p-6 text-ink shadow-2xl dark:border-line dark:bg-surface dark:text-ink">
            <p className="flex items-center gap-2 text-sm font-semibold text-brand"><Activity className="size-4" aria-hidden />Care at a glance</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {[["Departments", site.departments.length], ["Specialists", site.practitioners.length], ["Services", site.services.length], ["Facilities", site.facilities.length]].map(([label, count]) => (
                <div key={label} className="rounded-card bg-brand-soft p-4">
                  <p className="text-2xl font-bold">{count}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">For urgent symptoms, call emergency services. Online appointment requests are for scheduled visits only.</p>
          </Card>
        </div>
      </section>

      <Section id="about" title="Care built around your needs" intro={site.tagline} className="bg-surface">
        <p className="max-w-3xl text-lg leading-relaxed text-muted-foreground">{site.about}</p>
      </Section>

      <Section id="departments" title="Hospital departments" intro="Explore specialties and choose the right team for a scheduled visit.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {site.departments.map((department) => (
            <Card key={department.id} className="border-t-4 border-t-brand">
              <HeartPulse className="size-6 text-brand" aria-hidden />
              <h3 className="mt-3 font-semibold">{department.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{department.description}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section id="doctors" title="Find a doctor" intro="Review credentials and request a scheduled appointment with a specialist." className="bg-surface">
        <DoctorDirectory departments={site.departments} doctors={site.practitioners} currency={site.currency} timezone={site.timezone} profileBaseHref={`/hospital/${site.slug}/doctors`} />
      </Section>

      <Section id="services" title="Treatments and services">
        <div className="grid gap-4 md:grid-cols-2">
          {site.services.map((service) => (
            <Card key={service.name}>
              <h3 className="font-semibold">{service.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{service.description}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section id="facilities" title="Facilities and patient resources" className="bg-surface">
        <div className="mb-6 grid gap-4 md:grid-cols-2">
          <img src="/hospital-1.png" alt="Bright hospital ward and patient care area" className="h-64 w-full rounded-card object-cover" />
          <img src="/hospital-2.jpg" alt="Hospital facility and treatment environment" className="h-64 w-full rounded-card object-cover" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {site.facilities.map((facility) => (
            <Card key={facility.name}>
              <Building2 className="size-5 text-brand" aria-hidden />
              <h3 className="mt-2 font-semibold">{facility.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{facility.description}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section id="hours" title="Specialist appointment hours" intro="Appointment hours are listed by specialist." className="bg-brand-soft">
        <div className="grid gap-4 md:grid-cols-3">
          {site.practitioners.map((person) => (
            <Card key={person.id}>
              <h3 className="mb-2 flex items-center gap-2 font-semibold"><Clock3 className="size-4 text-brand" aria-hidden />{person.specialty}</h3>
              <p className="mb-2 text-sm text-muted-foreground">{person.name}</p>
              <Hours person={person} />
            </Card>
          ))}
        </div>
      </Section>

      <section className="bg-ink text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div><h2 className="text-xl font-semibold">Need emergency care?</h2><p className="mt-1 text-sm text-white/75">Do not wait for an online response. Call emergency services now.</p></div>
          <a href={telHref(site.emergencyNumber)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-card bg-white px-5 font-semibold text-ink"><Phone className="size-4" aria-hidden />Call {site.emergencyNumber}</a>
        </div>
      </section>

      <Testimonials site={site} />
      <BookingSection site={site} title="Request a hospital appointment" intro="Choose a specialist and a real available time. The care team will confirm your request." />
      <ContactSection site={site} />
    </SiteShell>
  );
}
