"use client";

import { Menu, PhoneCall, AlertCircle, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { apiKeyOf, sitePath } from "@/lib/site-utils";
import { cn } from "@/lib/utils/cn";
import type { Site } from "@/types/site";
import { StickyCta } from "./cta";
import { PageView, TrackedLink } from "./track";
import { ChatWidget } from "@/components/ai/chat-widget";
import { ThemeToggle } from "./theme-toggle";

export type NavItem = [label: string, href: string];

export function SiteHeader({ site, nav, bookingHref = "#book" }: { site: Site; nav: NavItem[]; bookingHref?: string }) {
  const [open, setOpen] = useState(false);
  const links = (className: string) => nav.map(([label, href]) => (
    <a
      key={href}
      href={href.startsWith("/") ? href : `#${href}`}
      onClick={() => setOpen(false)}
      className={className}
    >
      {label}
    </a>
  ));

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
        <Link href={sitePath(site)} className="flex items-center gap-2 font-heading text-xl font-bold tracking-tight text-ink">
          <span className="flex size-8 items-center justify-center rounded-lg bg-brand text-brand-fg font-sans text-sm font-black">
            +
          </span>
          <span className="truncate">{site.name}</span>
        </Link>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground border-r border-line pr-3">
            <span className="inline-flex size-2 rounded-full bg-green-500 animate-pulse" />
            <span className="font-medium">{site.isDemo ? "Demo profile" : "Accepting Patients"}</span>
          </div>

          <TrackedLink
            siteKey={apiKeyOf(site)}
            event="book_click"
            href={bookingHref}
            className={cn(buttonVariants({ size: "sm" }), "hidden sm:inline-flex bg-brand text-brand-fg hover:bg-brand/90")}
          >
            Book Appointment
          </TrackedLink>
          <ThemeToggle inline />

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                aria-label="Toggle navigation menu"
                className="flex size-10 items-center justify-center rounded-lg border border-line text-ink hover:bg-brand-soft lg:hidden"
              >
                <Menu className="size-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80 p-6 bg-surface">
              <SheetHeader className="p-0 pb-4 text-left border-b border-line">
                <SheetTitle className="font-heading text-lg font-bold text-ink">
                  {site.name}
                </SheetTitle>
                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                  <span className="inline-flex size-2 rounded-full bg-green-500" />
                  <span>Available for Consultations</span>
                </div>
              </SheetHeader>
              <nav aria-label="Mobile Navigation" className="flex flex-col gap-1 py-4">
                {links("rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-brand-soft hover:text-brand")}
              </nav>
              <div className="mt-auto pt-4 border-t border-line space-y-3">
                {site.emergencyNumber && (
                  <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-xs text-green-900 dark:text-green-100 flex items-center gap-2">
                    <AlertCircle className="size-4 shrink-0 text-green-700 dark:text-green-300" />
                    <span>Emergency: <strong>{site.emergencyNumber}</strong></span>
                  </div>
                )}
                <TrackedLink
                  siteKey={apiKeyOf(site)}
                  event="book_click"
                  href={bookingHref}
                  className={cn(buttonVariants({ size: "default" }), "w-full bg-brand text-brand-fg")}
                >
                  Book Appointment
                </TrackedLink>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <nav aria-label="Main" className="hidden border-t border-line lg:block">
        <div className="mx-auto max-w-7xl px-5">
          <div className="my-2 flex items-center justify-between gap-1 overflow-x-auto rounded-xl border border-line bg-surface p-1.5 shadow-sm">
            {links("shrink-0 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-page hover:text-ink")}
          </div>
        </div>
      </nav>
    </header>
  );
}

/** Wraps every template: theme, demo notice, header, footer, sticky CTA and assistant. */
export function SiteShell({ site, nav, children, bookingHref = "#book" }: { site: Site; nav: NavItem[]; children: React.ReactNode; bookingHref?: string }) {
  return (
    <div data-theme={site.kind} id="top" className="min-h-screen pb-24 md:pb-0 bg-page text-ink antialiased">
      {site.isDemo && (
        <div className="bg-green-500/15 border-b border-green-500/30 px-4 py-2 text-center text-xs font-medium text-green-900 dark:text-green-100 flex items-center justify-center gap-2">
          <ShieldCheck className="size-4 shrink-0" />
          <span>Demonstration healthcare website. All names, credentials, registrations, prices, and reviews are illustrative.</span>
        </div>
      )}
      <SiteHeader site={site} nav={nav} bookingHref={bookingHref} />
      <main>{children}</main>
      <footer className="border-t border-line bg-surface mt-16">
        <div className="mx-auto max-w-6xl px-5 py-12 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-3">
              <p className="font-heading text-lg font-bold text-ink">{site.name}</p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Providing compassionate, evidence-based medical care. Committed to high clinical standards and patient wellbeing.
              </p>
              <div className="flex items-center gap-2 text-xs font-medium text-brand">
                <ShieldCheck className="size-4" />{site.isDemo ? "Illustrative demo information" : "Verified Healthcare Practice"}
              </div>
            </div>

            <div className="space-y-2 text-sm text-muted-foreground">
              <p className="font-semibold text-ink text-base">Quick Links</p>
              <div className="flex flex-col gap-1.5">
                {nav.map(([label, href]) => (
                  <a key={href} href={href.startsWith("/") ? href : `#${href}`} className="hover:text-brand transition-colors">
                    {label}
                  </a>
                ))}
              </div>
            </div>

            <div className="space-y-3 text-sm text-muted-foreground">
              <p className="font-semibold text-ink text-base">Urgent Care & Legal</p>
              <p className="text-xs leading-relaxed">
                Information on this website is for educational purposes and is not a substitute for professional medical advice.
              </p>
              {site.emergencyNumber && (
                <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-xs text-green-800 dark:text-green-100 flex items-center gap-2">
                  <PhoneCall className="size-4 shrink-0 text-green-700 dark:text-green-300" />
                  <span>Medical Emergency? Call <strong>{site.emergencyNumber}</strong> immediately.</span>
                </div>
              )}
            </div>
          </div>

          <div className="pt-6 border-t border-line flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground gap-4">
            <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
            <p>
              <Link href="/dashboard" className="underline hover:text-ink">Staff Sign-In</Link>
            </p>
          </div>
        </div>
      </footer>
      <StickyCta site={site} bookingHref={bookingHref} />
      {site.ai.enabled && (
        <ChatWidget
          siteKey={apiKeyOf(site)}
          title={
            site.kind === "clinic"
              ? "AI Receptionist"
              : site.kind === "hospital"
              ? "Hospital Information Desk"
              : site.kind === "doctor"
              ? "Patient Assistant"
              : "Health Information Assistant"
          }
          greeting={site.ai.greeting}
          phone={site.phone}
          whatsapp={site.whatsapp}
          emergencyNumber={site.emergencyNumber}
        />
      )}
      <PageView siteKey={apiKeyOf(site)} />
    </div>
  );
}
