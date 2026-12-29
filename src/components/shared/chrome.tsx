import { PhoneCall, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { ChatWidget } from "@/components/ai/chat-widget";
import { apiKeyOf, sitePath } from "@/lib/site-utils";
import type { Site } from "@/types/site";
import { StickyCta } from "./cta";
import { SiteHeader, type NavItem } from "./site-header";
import { PageView } from "./track";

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
      <SiteHeader
        siteName={site.name}
        siteHref={sitePath(site)}
        siteKey={apiKeyOf(site)}
        isDemo={site.isDemo}
        emergencyNumber={site.emergencyNumber}
        nav={nav}
        bookingHref={bookingHref}
      />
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
            <p>Â© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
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
