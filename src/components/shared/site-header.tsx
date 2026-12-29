"use client";

import { AlertCircle, Menu } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils/cn";
import { ThemeToggle } from "./theme-toggle";
import { TrackedLink } from "./track";

export type NavItem = [label: string, href: string];

export function SiteHeader({
  siteName,
  siteHref,
  siteKey,
  isDemo,
  emergencyNumber,
  nav,
  bookingHref = "#book",
}: {
  siteName: string;
  siteHref: string;
  siteKey: string;
  isDemo: boolean;
  emergencyNumber: string;
  nav: NavItem[];
  bookingHref?: string;
}) {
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
    <header className="sticky top-0 z-30 border-b border-surface/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
        <Link href={siteHref} className="flex items-center gap-2 font-heading text-xl font-semibold tracking-tight text-ink">
          <span className="flex size-8 items-center justify-center rounded-lg bg-brand text-brand-fg font-sans text-sm font-black">
            +
          </span>
          <span className="truncate">{siteName}</span>
        </Link>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground border-r border-line pr-3">
            <span className="inline-flex size-2 rounded-full bg-surface animate-pulse" />
            <span className="font-medium">{isDemo ? "Demo profile" : "Accepting patients"}</span>
          </div>

          <TrackedLink
            siteKey={siteKey}
            event="book_click"
            href={bookingHref}
            className={cn(buttonVariants({ size: "sm" }), "hidden sm:inline-flex bg-brand text-brand-fg hover:bg-brand/90")}
          >
            Book appointment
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
                  {siteName}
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
                {emergencyNumber && (
                  <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-xs text-green-900 dark:text-green-100 flex items-center gap-2">
                    <AlertCircle className="size-4 shrink-0 text-green-700 dark:text-green-300" />
                    <span>Emergency: <strong>{emergencyNumber}</strong></span>
                  </div>
                )}
                <TrackedLink
                  siteKey={siteKey}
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
