import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CalendarDays, CheckCircle2, Clock3, XCircle } from "lucide-react";
import { Appointments } from "@/components/dashboard/appointments";
import { isAdmin } from "@/lib/auth";
import { db, getSite, siteKey, sitePath } from "@/lib/db";
import type { Appointment } from "@/types/appointment";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Appointment management",
  robots: { index: false },
};

type Props = { params: Promise<{ slug: string }> };

export default async function Page({ params }: Props) {
  if (!(await isAdmin())) redirect("/dashboard/login");

  const { slug } = await params;
  const site = await getSite("doctor", slug);
  if (!site) notFound();

  let appointments: Appointment[];
  try {
    appointments = (await db.listAppointments()).filter((appointment) => appointment.siteSlug === siteKey(site));
  } catch (error) {
    console.error("Could not load doctor appointments:", (error as Error).message);
    return <p role="alert" className="p-10">Could not load appointments. Check the database connection and try again.</p>;
  }

  const count = (status: Appointment["status"]) => appointments.filter((appointment) => appointment.status === status).length;
  const stats = [
    { label: "Total appointments", value: appointments.length, Icon: CalendarDays, color: "text-brand" },
    { label: "Awaiting confirmation", value: count("pending"), Icon: Clock3, color: "text-green-600" },
    { label: "Confirmed", value: count("confirmed"), Icon: CheckCircle2, color: "text-green-700" },
    { label: "Cancelled", value: count("cancelled"), Icon: XCircle, color: "text-muted-foreground" },
  ];

  return (
    <main data-theme="doctor" className="min-h-screen bg-page text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <div>
            <Link href={sitePath(site)} className="text-sm font-medium text-brand hover:underline">{site.name}</Link>
            <h1 className="mt-1 text-2xl font-semibold">Appointment management</h1>
          </div>
          <Link href={sitePath(site)} className="rounded-lg border border-line px-4 py-2 text-sm font-medium hover:bg-brand-soft">
            View practice website
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-8 px-5 py-8">
        <section aria-label="Appointment summary" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(({ label, value, Icon, color }) => (
            <article key={label} className="rounded-card border border-line bg-surface p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">{label}</p>
                <Icon className={`size-5 ${color}`} aria-hidden />
              </div>
              <p className="mt-3 text-3xl font-semibold tabular-nums">{value}</p>
            </article>
          ))}
        </section>

        <section aria-labelledby="appointments-heading" className="rounded-card border border-line bg-surface p-5 sm:p-6">
          <div className="mb-5">
            <h2 id="appointments-heading" className="text-xl font-semibold">Appointments</h2>
            <p className="mt-1 text-sm text-muted-foreground">Review patient requests and update their confirmation status.</p>
          </div>
          <Appointments
            site={site}
            appointments={appointments}
            apiEndpoint={`/api/doctor/${encodeURIComponent(site.slug)}/appointments`}
          />
        </section>
      </div>
    </main>
  );
}
