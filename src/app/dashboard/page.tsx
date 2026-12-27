import { redirect } from "next/navigation";
import { Dashboard } from "@/components/dashboard/dashboard";
import { isAdmin } from "@/lib/auth";
import { configuredProvider } from "@/lib/ai/provider";
import { db, getSites, siteKey, sitePath } from "@/lib/db";
import { createDemoDashboardData } from "@/lib/data/demo-dashboard";
import type { AppointmentStatus } from "@/types/appointment";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ site?: string }> }) {
  if (!(await isAdmin())) redirect("/dashboard/login");
  const sites = await getSites();
  const wanted = (await searchParams).site;
  const site = sites.find((s) => siteKey(s) === wanted) ?? sites[0];
  if (!site) return <p className="p-10">No sites configured. Check PRIMARY_SITE.</p>;
  const key = siteKey(site);
  let data;
  try {
    const [appointments, messages, events] = await Promise.all([db.listAppointments(), db.listMessages(), db.countEvents(key)]);
    data = { appointments: appointments.filter((a) => a.siteSlug === key), messages: messages.filter((m) => m.siteSlug === key), events };
  } catch {
    return <p role="alert" className="p-10">Could not reach the database. Check your Supabase settings and that schema.sql has been run.</p>;
  }
  const todayParts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: site.timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date()).map(({ type, value }) => [type, value]),
  );
  const today = `${todayParts.year}-${todayParts.month}-${todayParts.day}`;
  const demoPreview = site.isDemo && data.appointments.length === 0 ? createDemoDashboardData(site, today) : null;
  let previewStatuses: Record<string, AppointmentStatus> = {};
  if (demoPreview) {
    try {
      previewStatuses = await db.listDemoAppointmentStatuses(key);
    } catch (error) {
      console.error("Could not load saved demo appointment statuses:", (error as Error).message);
      return <p role="alert" className="p-10">Could not load saved sample appointment statuses. Check the database connection and schema.</p>;
    }
  }
  const dashboardData = demoPreview ? {
    appointments: demoPreview.appointments.map((appointment) => ({
      ...appointment,
      status: previewStatuses[appointment.id] ?? appointment.status,
    })),
    messages: data.messages.length ? data.messages : demoPreview.messages,
    events: Object.values(data.events).some((count) => count > 0) ? data.events : demoPreview.events,
  } : data;
  return <Dashboard key={key} site={site} sites={sites.map((s) => ({ key: siteKey(s), name: s.name }))} preview={sitePath(site)} {...dashboardData}
    storage={db.kind} ai={configuredProvider()} today={today} isSamplePreview={Boolean(demoPreview)} />;
}
