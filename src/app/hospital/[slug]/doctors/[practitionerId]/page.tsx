import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HospitalDoctorProfile } from "@/components/hospital/doctor-profile";
import { getSite } from "@/lib/db";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string; practitionerId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, practitionerId } = await params;
  const site = await getSite("hospital", slug);
  const person = site?.practitioners.find((p) => p.id === practitionerId);
  if (!site || !person) return {};
  return {
    title: `${person.name} | ${person.specialty} | ${site.name}`,
    description: `${person.qualifications}. ${person.experienceYears} years of experience at ${site.name}.`,
    robots: site.isDemo ? { index: false } : undefined,
    openGraph: { title: `${person.name} | ${site.name}`, description: person.specialty, type: "profile" },
  };
}

export default async function Page({ params }: Props) {
  const { slug, practitionerId } = await params;
  const site = await getSite("hospital", slug);
  const person = site?.practitioners.find((p) => p.id === practitionerId);
  if (!site || !person) notFound();
  return <HospitalDoctorProfile site={site} person={person} />;
}
