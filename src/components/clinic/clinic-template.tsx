import { Activity, Building2, Clock, Phone } from "lucide-react";
import { SiteShell } from "@/components/shared/chrome";
import { CtaRow } from "@/components/shared/cta";
import { BookingSection, ContactSection, Hours, Section, Testimonials } from "@/components/shared/sections";
import { Card } from "@/components/ui/card";
import { telHref } from "@/lib/utils/format";
import type { Site } from "@/types/site";
import { DoctorDirectory } from "./doctor-directory";

export function ClinicTemplate({ site }: { site: Site }) {
  return (
    <SiteShell site={site} nav={[["About", "about"], ["Departments", "departments"], ["Doctors", "doctors"], ["Facilities", "facilities"], ["Hours", "hours"], ["Contact", "contact"]]}>
      <div className="bg-ink text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-5 py-2 text-xs">
          <span>Emergency: call {site.emergencyNumber}</span>
          <a href={telHref(site.phone)} className="flex items-center gap-1"><Phone className="size-3" aria-hidden />Front desk {site.phone}</a>
        </div>
      </div>
      <section className="bg-brand text-brand-fg">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr] md:py-20">
          <div>
            <h1 className="text-4xl font-bold tracking-tight md:text-5xl">{site.name}</h1>
            <p className="mt-4 max-w-xl text-lg opacity-90">{site.tagline}</p>
            <CtaRow site={site} className="mt-8 [&>a:first-child]:bg-white [&>a:first-child]:text-brand" />
          </div>
          <dl className="grid grid-cols-2 gap-px self-end overflow-hidden rounded-card bg-white/25 text-center">
            {[["Departments", site.departments.length], ["Doctors", site.practitioners.length], ["Services", site.services.length], ["Facilities", site.facilities.length]].map(([label, n]) => (
              <div key={label} className="flex flex-col-reverse bg-brand p-5"><dt className="text-sm opacity-90">{label}</dt><dd className="text-3xl font-bold">{n}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      <Section id="about" title="About the clinic"><p className="max-w-3xl text-lg text-muted-foreground">{site.about}</p></Section>

      <Section id="departments" title="Medical departments" className="bg-surface">
        <div className="grid gap-4 md:grid-cols-3">
          {site.departments.map((d) => (
            <Card key={d.id} className="border-t-4 border-t-brand"><Activity className="size-6 text-brand" aria-hidden /><h3 className="mt-3 text-lg font-semibold">{d.name}</h3><p className="mt-1 text-sm text-muted-foreground">{d.description}</p></Card>
          ))}
        </div>
      </Section>

      <Section id="doctors" title="Our doctors" intro="Filter by department, then book directly.">
        <DoctorDirectory departments={site.departments} doctors={site.practitioners} currency={site.currency} timezone={site.timezone} />
      </Section>

      <Section id="services" title="Medical services" className="bg-surface">
        <ul className="grid gap-x-10 md:grid-cols-2">
          {site.services.map((s) => <li key={s.name} className="border-b border-line py-4"><h3 className="font-semibold">{s.name}</h3><p className="text-sm text-muted-foreground">{s.description}</p></li>)}
        </ul>
      </Section>

      <Section id="facilities" title="Facilities and equipment">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {site.facilities.map((f) => <Card key={f.name}><Building2 className="size-5 text-brand" aria-hidden /><h3 className="mt-2 font-semibold">{f.name}</h3><p className="mt-1 text-sm text-muted-foreground">{f.description}</p></Card>)}
        </div>
      </Section>

      <Section id="hours" title="Opening hours" intro="Hours are listed by doctor." className="bg-brand-soft">
        <div className="grid gap-4 md:grid-cols-3">
          {site.practitioners.map((p) => <Card key={p.id}><h3 className="mb-2 flex items-center gap-2 font-semibold"><Clock className="size-4 text-brand" aria-hidden />{p.specialty}</h3><p className="text-sm text-muted-foreground">{p.name}</p><Hours person={p} /></Card>)}
        </div>
      </Section>

      <Testimonials site={site} />
      <BookingSection site={site} />
      <ContactSection site={site} />
    </SiteShell>
  );
}
