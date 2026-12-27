import { Award, BookOpen, BriefcaseMedical, GraduationCap, Stethoscope } from "lucide-react";
import Link from "next/link";
import { SiteShell } from "@/components/shared/chrome";
import { CtaRow } from "@/components/shared/cta";
import { BookingSection, Section } from "@/components/shared/sections";
import { Card } from "@/components/ui/card";
import { sitePath } from "@/lib/site-utils";
import type { Practitioner } from "@/types/doctor";
import type { Site } from "@/types/site";

export const profileSectionTitles = {
  expertise: "Expertise",
  credentials: "Credentials and experience",
  publications: "Research and publications",
  "case-studies": "Illustrative case studies",
  book: "Book an appointment",
} as const;

export type ProfileSection = keyof typeof profileSectionTitles;

export function isProfileSection(section: string): section is ProfileSection {
  return Object.hasOwn(profileSectionTitles, section);
}

export function DoctorProfilePage({ site, doctor, section }: { site: Site; doctor: Practitioner; section: ProfileSection }) {
  const basePath = sitePath(site);
  const bookingHref = `${basePath}/book`;
  const profile = doctor.profile;
  const nav = [
    ["Overview", basePath],
    ["Expertise", `${basePath}/expertise`],
    ["Credentials", `${basePath}/credentials`],
    ["Research", `${basePath}/publications`],
    ["Case studies", `${basePath}/case-studies`],
    ["Book", bookingHref],
  ] as [string, string][];

  return (
    <SiteShell site={site} nav={nav} bookingHref={bookingHref}>
      <section className="bg-brand-soft">
        <div className="mx-auto max-w-6xl px-5 py-10 md:py-14">
          <Link href={basePath} className="text-sm font-medium text-brand hover:underline">← Back to profile</Link>
          <p className="mt-6 text-sm font-medium uppercase tracking-wide text-brand">{doctor.specialty} · Professional profile</p>
          <h1 className="mt-2 text-3xl font-semibold md:text-5xl">{profileSectionTitles[section]}</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            {doctor.name} · {doctor.experienceYears} years of experience
            {site.isDemo ? " · Fictional demonstration content" : ""}
          </p>
          <CtaRow site={site} bookingHref={bookingHref} className="mt-6" />
        </div>
      </section>

      {section === "expertise" && (
        <Section id="expertise" title="Specialties and skills" intro="Areas and capabilities listed for this practitioner profile.">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <Stethoscope className="size-6 text-brand" aria-hidden />
              <h2 className="mt-3 text-lg font-semibold">Specialties</h2>
              {profile?.specialties.length ? <ul className="mt-4 space-y-2">{profile.specialties.map((item) => <li key={item} className="border-t border-line pt-2">{item}</li>)}</ul> : <p className="mt-3 text-sm text-muted-foreground">Add verified specialty information before publishing this section.</p>}
            </Card>
            <Card>
              <Award className="size-6 text-brand" aria-hidden />
              <h2 className="mt-3 text-lg font-semibold">Skills</h2>
              {profile?.skills.length ? <ul className="mt-4 space-y-2">{profile.skills.map((item) => <li key={item} className="border-t border-line pt-2">{item}</li>)}</ul> : <p className="mt-3 text-sm text-muted-foreground">Add accurate, relevant skills before publishing this section.</p>}
            </Card>
          </div>
        </Section>
      )}

      {section === "credentials" && (
        <Section id="credentials" title="Education, certifications and experience" intro="Only publish credentials and employment history that have been checked against original sources.">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <GraduationCap className="size-6 text-brand" aria-hidden />
              <h2 className="mt-3 text-lg font-semibold">Education</h2>
              {profile?.education.length ? profile.education.map((item) => <div key={`${item.qualification}-${item.institution}`} className="mt-4 border-t border-line pt-3"><h3 className="font-medium">{item.qualification}</h3><p className="text-sm text-muted-foreground">{item.institution} · {item.year}</p></div>) : <p className="mt-3 text-sm text-muted-foreground">No verified education details have been added.</p>}
            </Card>
            <Card>
              <Award className="size-6 text-brand" aria-hidden />
              <h2 className="mt-3 text-lg font-semibold">Certifications and registration</h2>
              <p className="mt-2 text-sm text-muted-foreground">Registration: {doctor.registration}</p>
              {profile?.certifications.length ? profile.certifications.map((item) => <div key={`${item.name}-${item.issuer}`} className="mt-4 border-t border-line pt-3"><h3 className="font-medium">{item.name}</h3><p className="text-sm text-muted-foreground">{item.issuer} · {item.year}</p></div>) : <p className="mt-3 text-sm text-muted-foreground">No verified certifications have been added.</p>}
            </Card>
            <Card className="md:col-span-2">
              <BriefcaseMedical className="size-6 text-brand" aria-hidden />
              <h2 className="mt-3 text-lg font-semibold">Experience</h2>
              {profile?.experience.length ? profile.experience.map((item) => <div key={`${item.role}-${item.organization}`} className="mt-4 border-t border-line pt-3"><h3 className="font-medium">{item.role}</h3><p className="text-sm text-muted-foreground">{item.organization} · {item.period}</p><p className="mt-1 text-sm">{item.description}</p></div>) : <p className="mt-3 text-sm text-muted-foreground">No verified experience details have been added.</p>}
            </Card>
          </div>
        </Section>
      )}

      {section === "publications" && (
        <Section id="publications" title="Research and publications" intro="Publication records should link to a verifiable journal, publisher or academic identifier.">
          {profile?.publications.length ? <div className="grid gap-4">{profile.publications.map((item) => <Card key={`${item.title}-${item.year}`}><BookOpen className="size-6 text-brand" aria-hidden /><p className="mt-3 text-sm font-medium text-brand">{item.journal} · {item.year}</p><h2 className="mt-1 text-lg font-semibold">{item.title}</h2><p className="mt-2 text-sm text-muted-foreground">{item.description}</p></Card>)}</div> : <Card><p className="text-sm text-muted-foreground">No publication records have been added. Do not list unverified or invented papers.</p></Card>}
        </Section>
      )}

      {section === "case-studies" && (
        <Section id="case-studies" title="Illustrative case studies" intro="These examples are for demonstrating the website layout only—not patient stories, clinical advice, or evidence of successful treatment.">
          {profile?.caseStudies.length ? <div className="grid gap-4">{profile.caseStudies.map((item) => <Card key={item.title}><p className="text-xs font-semibold uppercase tracking-wide text-green-800 dark:text-green-300">Fictional example · not a real patient</p><h2 className="mt-2 text-lg font-semibold">{item.title}</h2><p className="mt-3"><strong>Scenario:</strong> {item.summary}</p><p className="mt-2"><strong>Workflow:</strong> {item.approach}</p><p className="mt-2 text-sm text-muted-foreground"><strong>Outcome:</strong> {item.outcome}</p></Card>)}</div> : <Card><p className="text-sm text-muted-foreground">No case studies have been added. Publish only appropriately consented, de-identified material that meets applicable professional rules.</p></Card>}
        </Section>
      )}

      {section === "book" && (
        <BookingSection site={site} title="Request a consultation" intro="Select a consultation type and preferred time. The practice must confirm the appointment." practitionerId={doctor.id} />
      )}
    </SiteShell>
  );
}
