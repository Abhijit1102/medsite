import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HospitalTemplate } from "@/components/hospital/hospital-template";
import { getSite } from "@/lib/db";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const site = await getSite("hospital", (await params).slug);
  return site ? {
    title: site.name,
    description: site.tagline,
    robots: site.isDemo ? { index: false } : undefined,
    openGraph: { title: site.name, description: site.tagline, type: "website" },
  } : {};
}

export default async function Page({ params }: Props) {
  const site = await getSite("hospital", (await params).slug);
  if (!site) notFound();
  return <HospitalTemplate site={site} />;
}
