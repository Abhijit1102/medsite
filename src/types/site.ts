import type { Practitioner, Service } from "./doctor";
import type { Department, Facility } from "./clinic";

export type SiteKind = "doctor" | "clinic" | "hospital" | "telemedicine";
export interface KnowledgeEntry { question: string; answer: string }
export interface Testimonial { name: string; text: string }

export interface Site {
  slug: string;
  kind: SiteKind;
  /** Demo sites show a banner and label all credentials as fictional. */
  isDemo: boolean;
  name: string;
  tagline: string;
  about: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  calendlyUrl?: string;
  /** Free-text query for Google Maps. Leave empty to hide the map. */
  mapQuery: string;
  timezone: string;
  currency: string;
  emergencyNumber: string;
  crisisLine: string;
  practitioners: Practitioner[];
  services: Service[];
  departments: Department[];
  facilities: Facility[];
  showTestimonials: boolean;
  testimonials: Testimonial[];
  ai: { enabled: boolean; greeting: string; instructions: string; knowledge: KnowledgeEntry[] };
}
