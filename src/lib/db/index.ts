import "server-only";
import { cache } from "react";
import { seedSites } from "@/lib/data/seed";
import type { Site, SiteKind } from "@/types/site";
import { fileStore } from "./file-store";
import { supabaseStore } from "./supabase-store";
import { siteKey, type Store } from "./types";

export * from "./types";
export { apiKeyOf, sitePath } from "@/lib/site-utils";

export const db: Store = process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY ? supabaseStore : fileStore;

export const getSites = cache(async (): Promise<Site[]> => {
  let overrides: Site[] = [];
  try { overrides = await db.getSiteOverrides(); }
  catch (e) { console.error("Could not load saved content, showing defaults:", (e as Error).message); }
  const map = new Map(seedSites.map((s) => [siteKey(s), s]));
  for (const s of overrides) map.set(siteKey(s), s);
  const all = [...map.values()];
  const primary = process.env.PRIMARY_SITE;
  return primary ? all.filter((s) => s.slug === primary || siteKey(s) === primary) : all;
});

export async function getSite(kind: SiteKind, slug: string) {
  return (await getSites()).find((s) => s.kind === kind && s.slug === slug);
}
/** APIs identify a site as kind + slug, because slugs may repeat across templates. */
export async function getSiteByKey(key: string) {
  return (await getSites()).find((s) => siteKey(s).replace("/", "--") === key);
}
