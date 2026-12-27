import { ArrowRight, Building2 } from "lucide-react";
import Link from "next/link";
import { getSites, sitePath } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ClinicDirectory() {
  const clinics = (await getSites()).filter((site) => site.kind === "clinic");

  return (
    <main className="mx-auto max-w-6xl px-5 py-14 md:py-24">
      <p className="font-semibold text-brand">MedSite</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">Clinic websites</h1>
      <p className="mt-5 max-w-2xl text-lg text-muted-foreground">Browse clinic profiles and their services.</p>
      {clinics.length > 0 ? (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {clinics.map((clinic) => (
            <Link
              key={sitePath(clinic)}
              href={sitePath(clinic)}
              className="group flex flex-col rounded-2xl border border-line bg-surface p-6 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <Building2 className="size-8 text-brand" aria-hidden />
              <h2 className="mt-5 text-xl font-semibold">{clinic.name}</h2>
              <p className="mt-2 text-muted-foreground">{clinic.tagline}</p>
              <span className="mt-6 flex items-center gap-2 font-medium text-brand">
                View clinic <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="mt-10 rounded-xl border border-line bg-surface p-6 text-muted-foreground">No clinic profiles are currently available.</p>
      )}
      <p className="mt-10 text-sm text-muted-foreground">
        <Link href="/" className="underline">Back to all websites</Link>
      </p>
    </main>
  );
}
