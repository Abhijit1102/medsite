"use client";
import { useEffect } from "react";
import type { EventType } from "@/types/appointment";

export function track(siteKey: string, type: EventType) {
  // Also pushed to dataLayer so Google Tag Manager can pick it up if you add it.
  (window as unknown as { dataLayer?: unknown[] }).dataLayer?.push({ event: type, site: siteKey });
  fetch("/api/events", { method: "POST", body: JSON.stringify({ siteSlug: siteKey, type }), keepalive: true }).catch(() => {});
}

export function PageView({ siteKey }: { siteKey: string }) {
  useEffect(() => { track(siteKey, "page_view"); }, [siteKey]);
  return null;
}

export function TrackedLink({ siteKey, event, ...props }: React.ComponentProps<"a"> & { siteKey: string; event: EventType }) {
  return <a {...props} onClick={() => track(siteKey, event)} />;
}
