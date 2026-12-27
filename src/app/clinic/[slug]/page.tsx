import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClinicTemplate } from "@/components/clinic/clinic-template";
import { getSite } from "@/lib/db";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const site = await getSite("clinic", (await params).slug);
  return site ? { title: site.name, description: site.tagline, robots: site.isDemo ? { index: false } : undefined } : {};
}

export default async function Page({ params }: Props) {
  const site = await getSite("clinic", (await params).slug);
  if (!site) notFound();
  return <ClinicTemplate site={site} />;
}
