import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DoctorTemplate } from "@/components/doctor/doctor-template";
import { getSite } from "@/lib/db";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string; practitionerId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, practitionerId } = await params;
  const site = await getSite("doctor", slug);
  const doctor = site?.practitioners.find((person) => person.id === practitionerId);
  if (!site || !doctor) return {};
  const description = doctor.bio || site.tagline;
  return {
    title: `${doctor.name} | ${doctor.specialty} | ${site.name}`,
    description,
    robots: site.isDemo ? { index: false } : undefined,
    openGraph: { title: `${doctor.name} | ${site.name}`, description, type: "profile" },
  };
}

export default async function Page({ params }: Props) {
  const { slug, practitionerId } = await params;
  const site = await getSite("doctor", slug);
  const doctor = site?.practitioners.find((person) => person.id === practitionerId);
  if (!site || !doctor) notFound();
  return <DoctorTemplate site={site} practitioner={doctor} />;
}
