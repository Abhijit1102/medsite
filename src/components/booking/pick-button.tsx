"use client";
import { buttonVariants } from "@/components/ui/button";

export function PickButton({ practitionerId }: { practitionerId: string }) {
  return <a href="#book" onClick={() => window.dispatchEvent(new CustomEvent("pick-practitioner", { detail: practitionerId }))} className={buttonVariants({ size: "sm" })}>Book this doctor</a>;
}
