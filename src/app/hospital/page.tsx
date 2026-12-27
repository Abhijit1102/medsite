import { ArrowRight, Building2 } from "lucide-react";
import Link from "next/link";
import { getSites, sitePath } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HospitalDirectory() {
  const hospitals = (await getSites()).filter((site) => site.kind === "hospital");

  return (
    <main className="mx-auto max-w-6xl px-5 py-14 md:py-24">
      <Link href="/" className="font-semibold text-brand">MedSite</Link>
      <h1 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">Hospital websites</h1>
      <p className="mt-5 max-w-2xl text-lg text-muted-foreground">Explore multi-specialty teams, hospital services and appointment options.</p>
      {hospitals.length > 0 ? (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {hospitals.map((hospital) => (
            <Link key={sitePath(hospital)} href={sitePath(hospital)} className="group flex flex-col rounded-2xl border border-line bg-surface p-6 transition hover:-translate-y-1 hover:shadow-lg">
              <Building2 className="size-8 text-brand" aria-hidden />
              <h2 className="mt-5 text-xl font-semibold">{hospital.name}</h2>
              <p className="mt-2 text-muted-foreground">{hospital.tagline}</p>
              <span className="mt-6 flex items-center gap-2 font-medium text-brand">View hospital <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden /></span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="mt-10 rounded-xl border border-line bg-surface p-6 text-muted-foreground">No hospital profiles are currently available.</p>
      )}
      <p className="mt-10 text-sm text-muted-foreground"><Link href="/" className="underline">Back to all websites</Link></p>
    </main>
  );
}
