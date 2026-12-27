import Link from "next/link";
import { BadgeCheck, GraduationCap, ShieldCheck, Stethoscope } from "lucide-react";
import { SiteShell } from "@/components/shared/chrome";
import { CtaRow } from "@/components/shared/cta";
import { BookingSection, Hours, Portrait, Section } from "@/components/shared/sections";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Practitioner } from "@/types/doctor";
import type { Site } from "@/types/site";

export function HospitalDoctorProfile({ site, person }: { site: Site; person: Practitioner }) {
  return (
    <SiteShell site={site} nav={[["Hospital", "hospital"], ["Profile", "profile"], ["Book", "book"]]}>
      <section id="hospital" className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-5 py-5">
          <Link href={`/hospital/${site.slug}#doctors`} className="text-sm font-medium text-brand underline underline-offset-4">← Back to the hospital directory</Link>
        </div>
      </section>

      <Section id="profile" title={person.name} badge={
        <span className="flex items-center gap-2">
          <BadgeCheck className="size-5 text-brand" aria-label="Verified practitioner" />
          {person.specialty && <Badge variant="secondary">{person.specialty}</Badge>}
        </span>
      }>
        <div className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_minmax(18rem,0.8fr)]">
          <div>
            <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">{person.bio}</p>
            <ul className="mt-6 space-y-3 text-sm">
              <li className="flex gap-2"><GraduationCap className="size-5 shrink-0 text-brand" aria-hidden />{person.qualifications}</li>
              <li className="flex gap-2"><Stethoscope className="size-5 shrink-0 text-brand" aria-hidden />{person.experienceYears} years of experience</li>
              <li className="flex gap-2"><ShieldCheck className="size-5 shrink-0 text-brand" aria-hidden />Registration: {person.registration}</li>
            </ul>
            <CtaRow site={site} className="mt-7" />
          </div>
          <Card className="grid gap-5 sm:grid-cols-[8rem_1fr] md:grid-cols-1 lg:grid-cols-[8rem_1fr]">
            <Portrait person={person} className="aspect-square w-full max-w-32 rounded-full" />
            <div><h2 className="font-semibold">Consultation hours</h2><p className="mb-2 text-sm text-muted-foreground">{site.timezone}</p><Hours person={person} /></div>
          </Card>
        </div>
      </Section>

      <BookingSection site={site} practitionerId={person.id} title={`Request a visit with ${person.name}`} intro="Choose an available time. Your request remains pending until the hospital team confirms it." />
    </SiteShell>
  );
}
