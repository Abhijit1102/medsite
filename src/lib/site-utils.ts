import type { Site } from "@/types/site";

export const apiKeyOf = (site: Pick<Site, "kind" | "slug">) => `${site.kind}--${site.slug}`;
export const sitePath = (site: Pick<Site, "kind" | "slug">) =>
  `/${site.kind === "telemedicine" ? "online-doctor" : site.kind}/${site.slug}`;
