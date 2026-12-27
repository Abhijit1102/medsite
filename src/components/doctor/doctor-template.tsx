import {
  Award, BadgeCheck, BookOpen, BriefcaseMedical, CalendarCheck, CalendarDays, ExternalLink, GraduationCap,
  Languages, MapPin, MessageCircle, ShieldAlert, Stethoscope,
} from "lucide-react";
import Link from "next/link";
import { SiteShell } from "@/components/shared/chrome";
import { CtaRow } from "@/components/shared/cta";
import { BookingSection, ContactSection, Hours, Portrait, Section, Testimonials } from "@/components/shared/sections";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";
import { waHref } from "@/lib/utils/format";
import { money } from "@/lib/utils/format";
import { sitePath } from "@/lib/site-utils";
import type { Practitioner } from "@/types/doctor";
import type { Site } from "@/types/site";

function externalUrl(value?: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || (url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname))
      ? url.toString()
      : undefined;
  } catch {
    return undefined;
  }
}

function reliableCitationSource(value?: string) {
  const url = externalUrl(value);
  if (!url) return undefined;
  const hostname = new URL(url).hostname.toLowerCase();
  const providers = ["scholar.google.com", "pubmed.ncbi.nlm.nih.gov", "openalex.org", "api.openalex.org", "crossref.org", "api.crossref.org", "semanticscholar.org", "api.semanticscholar.org"];
  return providers.some((provider) => hostname === provider || hostname.endsWith(`.${provider}`)) ? url : undefined;
}

function calendlyBookingUrl(value?: string) {
  const url = externalUrl(value);
  if (!url) return undefined;
  const host = new URL(url).hostname.toLowerCase();
  return host === "calendly.com" || host.endsWith(".calendly.com") ? url : undefined;
}

function isImageDocument(value?: string) {
  const url = externalUrl(value);
  return Boolean(url && /\.(?:jpe?g|png|webp)$/i.test(new URL(url).pathname));
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return <Card className="border-dashed text-sm text-muted-foreground">{children}</Card>;
}

function TimelineItem({ title, meta, details }: { title: string; meta: string; details?: string }) {
  return (
    <li className="relative pb-8 pl-8 last:pb-0">
      <span className="absolute left-0 top-1.5 size-3 rounded-full border-2 border-brand bg-surface" aria-hidden />
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-brand">{meta}</p>
      {details && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{details}</p>}
    </li>
  );
}

export function DoctorTemplate({ site, practitioner }: { site: Site; practitioner?: Practitioner }) {
  const doctor = practitioner ?? site.practitioners[0];
  const profile = doctor.profile;
  const bookingHref = "#booking-options";
  const calendly = calendlyBookingUrl(site.calendlyUrl);
  const specialties = profile?.specialties.length ? profile.specialties : [doctor.specialty];
  const affiliations = profile?.clinicAffiliations?.filter(Boolean) ?? [];
  const education = [...(profile?.education ?? [])].sort((a, b) => b.year.localeCompare(a.year));
  const training = [...(profile?.specializedTraining ?? [])].sort((a, b) => b.year.localeCompare(a.year));
  const experience = [...(profile?.experience ?? [])].sort((a, b) => {
    const year = (period: string, startDate?: string) => startDate?.slice(0, 4) ?? period.match(/\d{4}/)?.[0] ?? "";
    return year(b.period, b.startDate).localeCompare(year(a.period, a.startDate));
  });
  const schema = {
    "@context": "https://schema.org",
    "@type": "Physician",
    name: doctor.name,
    jobTitle: profile?.professionalTitle || doctor.specialty,
    description: doctor.bio || site.about,
    medicalSpecialty: doctor.specialty,
    telephone: site.phone || undefined,
    email: site.email || undefined,
    address: site.address ? { "@type": "PostalAddress", streetAddress: site.address } : undefined,
    worksFor: (affiliations.length ? affiliations : [site.name]).map((name) => ({ "@type": "MedicalOrganization", name })),
    alumniOf: education.map((item) => item.university || item.institution),
  };
  const schemaJson = JSON.stringify(schema).replace(/</g, "\\u003c");
  const profileBase = sitePath(site);
  const nav: [string, string][] = [
    ["Profile", "profile"],
  ];
  if (site.practitioners.length > 1) nav.push(["Our doctors", "team"]);
  nav.push(["Education", "education"], ["Experience", "experience"], ["Credentials", "credentials"], ["Research", "research"], ["Recognition", "achievements"]);
  if (profile?.caseStudies.length) nav.push(["Case studies", "case-studies"]);
  nav.push(["Services", "services"], ["Fees", "fees"], ["Book", "booking-options"]);
  nav.push(["Dashboard", `/dashboard?site=${encodeURIComponent(`${site.kind}/${site.slug}`)}`]);

  return (
    <SiteShell site={site} nav={nav} bookingHref={bookingHref}>
      {!site.isDemo && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schemaJson }} />}

      <section id="profile" className="relative overflow-hidden bg-[radial-gradient(circle_at_78%_22%,#dcfce7_0%,#f7fcf8_48%,#ffffff_100%)] dark:bg-[radial-gradient(circle_at_78%_22%,#14532d_0%,#0d2115_48%,#07140b_100%)]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-12 md:grid-cols-[1.25fr_0.75fr] md:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-brand/15 bg-surface px-3 py-1 text-sm font-medium text-brand">
              <Stethoscope className="size-4" aria-hidden />{profile?.professionalTitle || doctor.specialty}
            </p>
            <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight md:text-6xl">{doctor.name}</h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">{site.tagline}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {specialties.map((specialty) => <span key={specialty} className="rounded-full bg-brand-soft px-3 py-1 text-sm text-brand">{specialty}</span>)}
              {profile?.subspecialties?.map((specialty) => <span key={specialty} className="rounded-full border border-line bg-surface px-3 py-1 text-sm text-muted-foreground">{specialty}</span>)}
            </div>
            <div className="mt-6 grid max-w-xl gap-3 text-sm sm:grid-cols-2">
              <p className="flex items-center gap-2"><BriefcaseMedical className="size-4 text-brand" aria-hidden />{doctor.experienceYears} years of experience</p>
              <p className="flex items-center gap-2"><MapPin className="size-4 text-brand" aria-hidden />{affiliations[0] || site.name}</p>
              <p className="flex items-center gap-2"><GraduationCap className="size-4 text-brand" aria-hidden />{doctor.qualifications || "Qualifications not provided"}</p>
              <p className="flex items-center gap-2"><ShieldAlert className="size-4 text-brand" aria-hidden />Registration: {doctor.registration || "Not provided"}</p>
            </div>
            <CtaRow site={site} bookingHref={bookingHref} className="mt-8" />
          </div>
          <div className="mx-auto w-full max-w-sm">
            <Portrait person={doctor} eager className="aspect-[4/5] w-full rounded-b-[2rem] rounded-t-[12rem] border-8 border-white object-cover shadow-[0_24px_70px_rgb(20_50_37/0.14)]" />
            <div className="mt-4 rounded-2xl border border-line bg-surface/90 p-4 shadow-sm">
              <p className="font-semibold">{site.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">{site.address}</p>
              {profile?.languages?.length ? <p className="mt-3 flex items-center gap-2 text-sm"><Languages className="size-4 text-brand" aria-hidden />{profile.languages.join(" · ")}</p> : null}
            </div>
          </div>
        </div>
      </section>

      {site.practitioners.length > 1 && (
        <Section id="team" title="Meet the doctors" className="bg-surface" intro="Explore each clinician's profile, qualifications, experience, and appointment options.">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {site.practitioners.map((person) => (
              <Link key={person.id} href={`${profileBase}/${person.id}`} className="group rounded-card border border-line bg-page p-4 transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md">
                <div className="flex items-center gap-4">
                  <Portrait person={person} className="size-20 shrink-0 rounded-full border border-line" />
                  <div className="min-w-0">
                    <h3 className="font-semibold group-hover:text-brand">{person.name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{person.profile?.professionalTitle || person.specialty}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{person.experienceYears} years · {person.qualifications}</p>
                  </div>
                </div>
                <span className="mt-4 inline-flex text-sm font-medium text-brand">View profile <ExternalLink className="ml-1 size-4" aria-hidden /></span>
              </Link>
            ))}
          </div>
        </Section>
      )}

      <Section id="about" title="A thoughtful approach to care" className="bg-surface">
        <div className="grid gap-8 md:grid-cols-[1.4fr_0.6fr]">
          <div>
            <p className="max-w-3xl font-heading text-xl leading-relaxed">{site.about}</p>
            {doctor.bio && <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">{doctor.bio}</p>}
            {profile?.skills.length ? (
              <ul className="mt-6 flex flex-wrap gap-2">
                {profile.skills.map((skill) => <li key={skill} className="rounded-full border border-line px-3 py-1.5 text-sm">{skill}</li>)}
              </ul>
            ) : null}
          </div>
          <Card className="h-fit">
            <h3 className="font-semibold">Professional details</h3>
            <dl className="mt-3 divide-y divide-line text-sm">
              <div className="py-3"><dt className="text-muted-foreground">Registration council</dt><dd className="mt-1 font-medium">{profile?.registrationCouncil || "Not provided"}</dd></div>
              <div className="py-3"><dt className="text-muted-foreground">Registration number</dt><dd className="mt-1 font-medium">{doctor.registration || "Not provided"}</dd></div>
              <div className="py-3"><dt className="text-muted-foreground">Current affiliation</dt><dd className="mt-1 font-medium">{affiliations.length ? affiliations.join(", ") : site.name}</dd></div>
              <div className="py-3"><dt className="text-muted-foreground">Languages</dt><dd className="mt-1 font-medium">{profile?.languages?.length ? profile.languages.join(", ") : "Not provided"}</dd></div>
            </dl>
            {externalUrl(profile?.registrationVerificationUrl) && (
              <a className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline" href={externalUrl(profile?.registrationVerificationUrl)} target="_blank" rel="noreferrer">
                Registration source <ExternalLink className="size-4" aria-hidden />
              </a>
            )}
          </Card>
        </div>
      </Section>

      <Section id="education" title="Education and specialized training" intro="Qualifications and training are shown as entered in the practice profile.">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <h3 className="mb-5 flex items-center gap-2 text-lg font-semibold"><GraduationCap className="size-5 text-brand" aria-hidden />Academic qualifications</h3>
            {education.length ? (
              <ol className="ml-1 border-l-2 border-brand/20">{education.map((item, index) => (
                <TimelineItem key={`${item.qualification}-${item.institution}-${index}`} title={item.degree || item.qualification}
                  meta={[item.institution, item.university, item.country, item.year].filter(Boolean).join(" · ")} details={item.details} />
              ))}</ol>
            ) : <EmptyState>No academic qualifications have been added to this profile.</EmptyState>}
          </div>
          <div>
            <h3 className="mb-5 flex items-center gap-2 text-lg font-semibold"><Award className="size-5 text-brand" aria-hidden />Fellowship and specialized training</h3>
            {training.length ? (
              <ol className="ml-1 border-l-2 border-brand/20">{training.map((item, index) => (
                <TimelineItem key={`${item.qualification}-${item.institution}-${index}`} title={item.degree || item.qualification}
                  meta={[item.institution, item.university, item.country, item.year].filter(Boolean).join(" · ")} details={item.details} />
              ))}</ol>
            ) : <EmptyState>No fellowship or specialized training details have been added.</EmptyState>}
          </div>
        </div>
      </Section>

      <Section id="experience" title="Professional experience" className="bg-brand-soft" intro="Career history is displayed in reverse chronological order when dates are provided.">
        {experience.length ? (
          <ol className="ml-1 max-w-4xl border-l-2 border-brand/20">{experience.map((item, index) => (
            <TimelineItem key={`${item.organization}-${item.role}-${index}`} title={item.role}
              meta={`${item.organization} · ${item.current ? `Current${item.period ? ` · ${item.period}` : ""}` : item.period}`}
              details={[item.description, item.responsibilities?.filter(Boolean).join(" · ")].filter(Boolean).join(" — ")} />
          ))}</ol>
        ) : <EmptyState>No professional experience entries have been added.</EmptyState>}
      </Section>

      <Section id="credentials" title="Certificates and credentials" intro="A certificate is only marked verified when the profile includes a verification source and the practice has explicitly marked it verified. Demo records are never presented as verified.">
        {profile?.certifications.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {profile.certifications.map((certificate, index) => {
              const verificationUrl = externalUrl(certificate.verificationUrl);
              const documentUrl = externalUrl(certificate.documentUrl);
              const expired = certificate.status === "expired" || Boolean(certificate.expiryDate && certificate.expiryDate < new Date().toISOString().slice(0, 10));
              const verified = !site.isDemo && !expired && certificate.status === "verified" && Boolean(verificationUrl);
              const status = expired ? "Expired" : verified ? "Verified source provided" : site.isDemo ? "Unverified demo record" : "Unverified";
              return (
                <Card key={`${certificate.name}-${index}`} className="transition hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex items-start justify-between gap-3">
                    <div><h3 className="font-semibold">{certificate.name}</h3><p className="mt-1 text-sm text-muted-foreground">{certificate.issuer}</p></div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${verified ? "bg-green-100 text-green-900" : "bg-green-50 text-green-800"}`}>
                      {verified && <BadgeCheck className="mr-1 inline size-3.5" aria-hidden />}{status}
                    </span>
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div><dt className="text-muted-foreground">Issued</dt><dd>{certificate.issueDate || certificate.year || "Not provided"}</dd></div>
                    <div><dt className="text-muted-foreground">Expires</dt><dd>{certificate.expiryDate || "Not provided"}</dd></div>
                    {certificate.certificateNumber && <div className="col-span-2"><dt className="text-muted-foreground">Certificate number</dt><dd>{certificate.certificateNumber}</dd></div>}
                  </dl>
                  {documentUrl && isImageDocument(documentUrl) && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={documentUrl} alt={`${certificate.name} document preview`} loading="lazy" decoding="async" className="mt-4 max-h-48 w-full rounded-lg border border-line bg-white object-contain p-2" />
                  )}
                  <div className="mt-4 flex flex-wrap gap-4 border-t border-line pt-3 text-sm">
                    {documentUrl && <a className="inline-flex items-center gap-1 font-medium text-brand hover:underline" href={documentUrl} target="_blank" rel="noreferrer">View document <ExternalLink className="size-3.5" aria-hidden /></a>}
                    {verificationUrl && <a className="inline-flex items-center gap-1 font-medium text-brand hover:underline" href={verificationUrl} target="_blank" rel="noreferrer">Verification source <ExternalLink className="size-3.5" aria-hidden /></a>}
                    {!documentUrl && !verificationUrl && <span className="text-muted-foreground">No public document or verification source provided.</span>}
                  </div>
                </Card>
              );
            })}
          </div>
        ) : <EmptyState>No certificates have been added. Unverified records will be labelled as such.</EmptyState>}
      </Section>

      <Section id="research" title="Research and publications" className="bg-surface" intro="Publication links and citation counts are shown only when a source is provided.">
        <div className="mb-5 flex flex-wrap items-center gap-4">
          {externalUrl(profile?.orcidUrl) && <a className="inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline" href={externalUrl(profile?.orcidUrl)} target="_blank" rel="noreferrer">ORCID profile <ExternalLink className="size-4" aria-hidden /></a>}
        </div>
        {profile?.publications.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {profile.publications.map((paper, index) => {
              const links = [
                ["DOI", paper.doi && /^10\.\d{4,9}\/\S+$/.test(paper.doi) ? `https://doi.org/${paper.doi}` : undefined],
                ["PubMed", externalUrl(paper.pubMedUrl)],
                ["Google Scholar", externalUrl(paper.googleScholarUrl)],
                ["Publication", externalUrl(paper.externalUrl)],
              ].filter((link): link is [string, string] => Boolean(link[1]));
              const citationSource = reliableCitationSource(paper.citationSourceUrl);
              const hasSourcedCitations = paper.citationCount !== undefined && Boolean(citationSource) && Boolean(paper.citationCheckedAt);
              return (
                <Card key={`${paper.title}-${index}`} className="transition hover:-translate-y-0.5 hover:shadow-md">
                  <BookOpen className="size-5 text-brand" aria-hidden />
                  <h3 className="mt-3 font-semibold leading-snug">{paper.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{paper.journal}{paper.publicationDate ? ` · ${paper.publicationDate}` : paper.year ? ` · ${paper.year}` : ""}</p>
                  {paper.description && <p className="mt-3 text-sm leading-relaxed">{paper.description}</p>}
                  {hasSourcedCitations && (
                    <p className="mt-3 text-xs text-muted-foreground">
                      {paper.citationCount} citations · checked {paper.citationCheckedAt} · <a className="underline" href={citationSource} target="_blank" rel="noreferrer">source</a>
                    </p>
                  )}
                  {links.length > 0 && <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-line pt-3">{links.map(([label, url]) => <a key={label} className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline" href={url} target="_blank" rel="noreferrer">{label}<ExternalLink className="size-3.5" aria-hidden /></a>)}</div>}
                </Card>
              );
            })}
          </div>
        ) : <EmptyState>No publications have been added.</EmptyState>}
      </Section>

      <Section id="achievements" title="Achievements and professional recognition">
        {profile?.achievements?.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {profile.achievements.map((item, index) => <Card key={`${item.title}-${index}`}>
              <Award className="size-5 text-brand" aria-hidden />
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-brand">{item.category}</p>
              <h3 className="mt-1 font-semibold">{item.title}</h3>
              {(item.organization || item.date) && <p className="mt-1 text-sm text-muted-foreground">{[item.organization, item.date].filter(Boolean).join(" · ")}</p>}
              {item.description && <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>}
            </Card>)}
          </div>
        ) : <EmptyState>No awards, honors, conference presentations, CME credits, or memberships have been added.</EmptyState>}
      </Section>

      {profile?.caseStudies.length ? (
        <Section id="case-studies" title="Clinical case studies" className="bg-brand-soft" intro={site.isDemo ? "Fictional demonstration content only—not real patient cases or evidence of clinical outcomes." : "Publish case details only with appropriate consent, de-identification, and professional approval."}>
          <div className="grid gap-4 md:grid-cols-2">{profile.caseStudies.map((caseStudy, index) => <Card key={`${caseStudy.title}-${index}`}>
            <h3 className="font-semibold">{caseStudy.title}</h3>
            <p className="mt-3 text-sm"><strong>Context:</strong> {caseStudy.summary}</p>
            <p className="mt-2 text-sm"><strong>Approach:</strong> {caseStudy.approach}</p>
            <p className="mt-2 text-sm text-muted-foreground"><strong>Outcome:</strong> {caseStudy.outcome}</p>
          </Card>)}</div>
        </Section>
      ) : null}

      <Section id="services" title="Clinical services and preparation" className="bg-surface">
        {site.services.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {site.services.map((service, index) => <Card key={`${service.name}-${index}`}>
              <p className="text-xs font-semibold uppercase tracking-wide text-brand">{service.type || "Clinical service"}</p>
              <h3 className="mt-2 font-semibold">{service.name}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{service.description}</p>
              {service.preparation && <p className="mt-3 border-t border-line pt-3 text-sm"><strong>Before your visit:</strong> {service.preparation}</p>}
            </Card>)}
          </div>
        ) : <EmptyState>No clinical services have been added.</EmptyState>}
      </Section>

      <Section id="fees" title="Consultation options and availability">
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <h3 className="text-lg font-semibold">Consultation fees</h3>
            {doctor.consultationTypes.length ? (
              <ul className="mt-3 divide-y divide-line">
                {doctor.consultationTypes.map((consultation) => <li key={consultation.id} className="flex justify-between gap-4 py-3"><span>{consultation.label}</span><strong>{money(consultation.fee, site.currency)}</strong></li>)}
              </ul>
            ) : <p className="mt-2 text-sm text-muted-foreground">Contact the clinic for fees.</p>}
          </Card>
          <Card><h3 className="mb-3 text-lg font-semibold">Clinic hours</h3><Hours person={doctor} /></Card>
        </div>
      </Section>

      <Section id="booking-options" title="Choose how to book" intro="Use the website form, message the clinic on WhatsApp, or continue to the clinic's Calendly page when configured." containerClassName="max-w-4xl">
        <div className={cn("mx-auto grid w-full gap-4", calendly ? "max-w-5xl sm:grid-cols-2 lg:grid-cols-3" : "max-w-4xl sm:grid-cols-2")}>
          <Card className="flex flex-col items-start">
            <MessageCircle className="size-6 text-brand" aria-hidden />
            <h3 className="mt-3 font-semibold">Book through WhatsApp</h3>
            <p className="mt-2 flex-1 text-sm text-muted-foreground">Send a booking request to the clinic. Staff will follow up to confirm availability.</p>
            {site.whatsapp && <a className={cn(buttonVariants({ variant: "outline" }), "mt-5")} href={waHref(site.whatsapp, `Hello, I would like to request an appointment with ${doctor.name} at ${site.name}.`)} target="_blank" rel="noreferrer">Message on WhatsApp</a>}
          </Card>
          {calendly && (
            <Card className="flex flex-col items-start">
              <CalendarCheck className="size-6 text-brand" aria-hidden />
              <h3 className="mt-3 font-semibold">Choose a time on Calendly</h3>
              <p className="mt-2 flex-1 text-sm text-muted-foreground">Open the clinic&apos;s scheduling page to view its current availability.</p>
              <a className={cn(buttonVariants(), "mt-5")} href={calendly} target="_blank" rel="noreferrer">Open Calendly <ExternalLink aria-hidden /></a>
            </Card>
          )}
          <Card className="flex flex-col items-start">
            <CalendarDays className="size-6 text-brand" aria-hidden />
            <h3 className="mt-3 font-semibold">Request through this website</h3>
            <p className="mt-2 flex-1 text-sm text-muted-foreground">Select an available slot. The request remains pending until clinic staff confirm it.</p>
            <a className={cn(buttonVariants({ variant: "outline" }), "mt-5")} href="#book">Use appointment form</a>
          </Card>
        </div>
      </Section>

      <BookingSection site={site} title="Request an appointment" intro="Select a consultation type and preferred time. The clinic will contact you to confirm." practitionerId={doctor.id} />
      <p className="mx-auto mt-4 flex max-w-6xl items-start gap-2 px-5 text-xs text-muted-foreground"><CalendarDays className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />If you need urgent medical care, call {site.emergencyNumber}; do not wait for an online appointment request.</p>

      <Testimonials site={site} />
      <ContactSection site={site} />
    </SiteShell>
  );
}
