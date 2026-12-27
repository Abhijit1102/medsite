import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DoctorProfilePage, isProfileSection, profileSectionTitles } from "@/components/telemedicine/doctor-profile-page";
import { getSite } from "@/lib/db";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string; section: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, section } = await params;
  const site = await getSite("telemedicine", slug);
  const doctor = site?.practitioners[0];
  if (!site || !doctor || !isProfileSection(section)) return {};
  return {
    title: `${profileSectionTitles[section]} | ${doctor.name}`,
    description: `${profileSectionTitles[section]} for ${doctor.name}, ${doctor.specialty}.`,
    robots: site.isDemo ? { index: false } : undefined,
  };
}

export default async function Page({ params }: Props) {
  const { slug, section } = await params;
  const site = await getSite("telemedicine", slug);
  const doctor = site?.practitioners[0];
  if (!site || !doctor || !isProfileSection(section)) notFound();
  return <DoctorProfilePage site={site} doctor={doctor} section={section} />;
}
