import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DoctorTemplate } from "@/components/doctor/doctor-template";
import { getSite } from "@/lib/db";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const site = await getSite("doctor", (await params).slug);
  const doctor = site?.practitioners[0];
  if (!site || !doctor) return {};
  return {
    title: `${doctor.name} | ${doctor.specialty} | ${site.name}`,
    description: doctor.bio || site.tagline,
    robots: site.isDemo ? { index: false } : undefined,
    openGraph: { title: `${doctor.name} | ${site.name}`, description: doctor.bio || site.tagline, type: "profile" },
  };
}

export default async function Page({ params }: Props) {
  const site = await getSite("doctor", (await params).slug);
  if (!site || !site.practitioners[0]) notFound();
  return <DoctorTemplate site={site} />;
}
