import Image from "next/image";
import { cn } from "@/lib/utils/cn";
import type { Practitioner } from "@/types/doctor";

export function Portrait({ person, className, eager = false }: { person: Practitioner; className?: string; eager?: boolean }) {
  if (person.photoUrl?.startsWith("/"))
    return (
      <div className={cn("relative overflow-hidden", className)}>
        <Image src={person.photoUrl} alt={person.name} fill sizes="(max-width: 768px) 100vw, 40vw" loading={eager ? "eager" : "lazy"}
          className={className?.split(/\s+/).includes("object-contain") ? "object-contain" : "object-cover"} />
      </div>
    );
  if (person.photoUrl)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={person.photoUrl} alt={person.name} loading="lazy" decoding="async" className={cn("object-cover", className)} />;
  return (
    <div role="img" aria-label={`Photo placeholder for ${person.name}`} className={cn("relative overflow-hidden bg-brand-soft", className)}>
      <svg viewBox="0 0 200 240" preserveAspectRatio="xMidYMax meet" className="size-full text-brand" aria-hidden>
        <circle cx="100" cy="92" r="42" fill="currentColor" opacity=".35" />
        <path d="M24 240c0-52 34-88 76-88s76 36 76 88z" fill="currentColor" opacity=".55" />
        <path d="M80 156l20 38 20-38" fill="none" stroke="white" strokeWidth="6" />
      </svg>
      <span className="absolute left-1/2 top-3 -translate-x-1/2 whitespace-nowrap rounded-full bg-surface/90 px-3 py-1 text-xs text-muted-foreground">Photo placeholder</span>
    </div>
  );
}
