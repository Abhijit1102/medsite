import { MessageCircle, Phone } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { apiKeyOf } from "@/lib/site-utils";
import { cn } from "@/lib/utils/cn";
import { telHref, waHref } from "@/lib/utils/format";
import type { Site } from "@/types/site";
import { TrackedLink } from "./track";

export function CtaRow({ site, className, bookingHref = "#book" }: { site: Site; className?: string; bookingHref?: string }) {
  const key = apiKeyOf(site);
  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      <TrackedLink siteKey={key} event="book_click" href={bookingHref} className={cn(buttonVariants({ size: "lg" }), "flex-1 bg-gold text-white")}>Book appointment</TrackedLink>
      <TrackedLink siteKey={key} event="call_click" href={telHref(site.phone)} className={cn(buttonVariants({ size: "lg", variant: "outline" }), "flex-1 bg-surface text-ink border-border")}><Phone aria-hidden />Call now</TrackedLink>
      <TrackedLink siteKey={key} event="whatsapp_click" href={waHref(site.whatsapp, `Hello, I would like to book an appointment with ${site.name}.`)} target="_blank" rel="noreferrer" className={cn(buttonVariants({ size: "lg", variant: "outline" }), "flex-1 bg-surface text-ink border-border")}><MessageCircle aria-hidden />WhatsApp</TrackedLink>
    </div>
  );
}

export function StickyCta({ site, bookingHref = "#book" }: { site: Site; bookingHref?: string }) {
  const key = apiKeyOf(site);
  const icon = "flex size-12 shrink-0 items-center justify-center rounded-[var(--radius-card)] border border-surface bg-surface";
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-surface/95 p-3 backdrop-blur md:hidden">
      <TrackedLink siteKey={key} event="call_click" href={telHref(site.phone)} aria-label="Call now" className={icon}><Phone className="size-5" /></TrackedLink>
      <TrackedLink siteKey={key} event="whatsapp_click" href={waHref(site.whatsapp, "Hello, I would like to book an appointment.")} target="_blank" rel="noreferrer" aria-label="WhatsApp" className={icon}><MessageCircle className="size-5" /></TrackedLink>
      <TrackedLink siteKey={key} event="book_click" href={bookingHref} className={cn(buttonVariants({ size: "lg" }), "flex-1 bg-gold text-white")}>Book appointment</TrackedLink>
    </div>
  );
}
