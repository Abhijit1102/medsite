import { z } from "zod";
import { EVENT_TYPES } from "@/types/appointment";

const text = (max: number) => z.string().trim().max(max);
const required = (max: number, label: string) => text(max).min(1, `${label} is required`);
const slug = z.string().regex(/^[a-z0-9-]{1,60}$/);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date");
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Choose a time");
const phone = text(20).regex(/^\+?[\d\s()-]{8,20}$/, "Enter a valid phone number");
const email = z.union([z.literal(""), z.email("Enter a valid email")]);
const httpsOrLocalUrl = z.union([
  z.literal(""),
  z.string().regex(/^https:\/\/[^\s"'<>]+$|^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/[^\s"'<>]+$/i, "Use an https:// URL"),
]);
const optionalUrl = httpsOrLocalUrl.optional();
const optionalDate = z.union([z.literal(""), date]).optional();
const calendlyUrl = z.union([
  z.literal(""),
  z.string().regex(/^https:\/\/(?:[a-z0-9-]+\.)?calendly\.com\/[^\s"'<>]+$/i, "Enter a valid HTTPS Calendly URL"),
]).optional();

const educationSchema = z.object({
  qualification: required(120, "Qualification"),
  institution: required(160, "Institution"),
  year: required(20, "Graduation year"),
  degree: text(120).optional(),
  university: text(160).optional(),
  country: text(80).optional(),
  details: text(500).optional(),
});
const certificationSchema = z.object({
  name: required(160, "Certificate title"),
  issuer: required(160, "Issuing organization"),
  year: text(20),
  issueDate: optionalDate,
  expiryDate: optionalDate,
  certificateNumber: text(100).optional(),
  documentUrl: optionalUrl,
  verificationUrl: optionalUrl,
  status: z.enum(["unverified", "verified", "expired"]).optional(),
});
const experienceSchema = z.object({
  role: required(120, "Job designation"),
  organization: required(160, "Hospital or clinic"),
  period: required(80, "Employment duration"),
  description: text(1000),
  startDate: optionalDate,
  endDate: optionalDate,
  current: z.boolean().optional(),
  responsibilities: z.array(text(200)).max(20).optional(),
});
const publicationSchema = z.object({
  title: required(300, "Paper title"),
  journal: required(200, "Journal name"),
  year: required(20, "Publication year"),
  description: text(1000),
  publicationDate: optionalDate,
  doi: z.union([z.literal(""), z.string().regex(/^10\.\d{4,9}\/\S+$/, "Enter a valid DOI")]).optional(),
  pubMedUrl: optionalUrl,
  googleScholarUrl: optionalUrl,
  externalUrl: optionalUrl,
  citationCount: z.number().int().min(0).optional(),
  citationSourceUrl: optionalUrl,
  citationCheckedAt: optionalDate,
});
const profileSchema = z.object({
  specialties: z.array(text(100)).max(30).default([]),
  skills: z.array(text(120)).max(40).default([]),
  professionalTitle: text(120).optional(),
  subspecialties: z.array(text(100)).max(30).optional(),
  languages: z.array(text(60)).max(30).optional(),
  registrationCouncil: text(160).optional(),
  registrationVerificationUrl: optionalUrl,
  clinicAffiliations: z.array(text(160)).max(30).optional(),
  orcidUrl: optionalUrl,
  education: z.array(educationSchema).max(40).default([]),
  specializedTraining: z.array(educationSchema).max(40).optional(),
  certifications: z.array(certificationSchema).max(40).default([]),
  experience: z.array(experienceSchema).max(40).default([]),
  publications: z.array(publicationSchema).max(100).default([]),
  caseStudies: z.array(z.object({
    title: text(160), summary: text(800), approach: text(800), outcome: text(800),
  })).max(40).default([]),
  achievements: z.array(z.object({
    title: required(160, "Achievement"),
    category: z.enum(["award", "honor", "conference", "cme", "membership", "recognition"]),
    organization: text(160).optional(),
    date: optionalDate,
    description: text(800).optional(),
  })).max(100).optional(),
});

export const bookingSchema = z.object({
  siteSlug: slug,
  practitionerId: slug,
  patientName: text(80).min(2, "Enter your name"),
  phone,
  email: email.optional(),
  date,
  time,
  consultationType: required(40, "Consultation type"),
  reason: text(300).optional(),
  intake: z.object({ ageGroup: text(30), city: text(60), language: text(40), allergies: text(200) }).partial().optional(),
  consent: z.literal(true, { error: "Please accept to continue" }),
});
export type BookingInput = z.infer<typeof bookingSchema>;

export const contactSchema = z.object({
  siteSlug: slug,
  name: text(80).min(2, "Enter your name"),
  contact: text(100).min(5, "Enter a phone number or email"),
  body: text(600).min(5, "Write a short message"),
  source: z.enum(["contact-form", "ai-escalation"]),
  consent: z.literal(true, { error: "Please accept to continue" }),
});
export type ContactInput = z.infer<typeof contactSchema>;

export const chatSchema = z.object({
  siteSlug: slug,
  consent: z.literal(true, { error: "Consent is required before chatting" }),
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(3000) }))
    .min(1).max(12)
    .refine((m) => m[m.length - 1].role === "user" && m[m.length - 1].content.length <= 600, "Keep your question under 600 characters"),
});

export const adminChatSchema = z.object({
  siteSlug: z.string().regex(/^(doctor|clinic|hospital|telemedicine)--[a-z0-9-]{1,60}$/),
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(3000) }))
    .min(1).max(12)
    .refine((m) => m[m.length - 1].role === "user" && m[m.length - 1].content.length <= 600, "Keep your question under 600 characters"),
});

export const eventSchema = z.object({ siteSlug: slug, type: z.enum(EVENT_TYPES) });
export const statusSchema = z.object({ id: z.uuid(), status: z.enum(["pending", "confirmed", "cancelled"]) });
export const demoStatusSchema = z.object({
  siteKey: z.string().regex(/^(doctor|clinic|hospital|telemedicine)--[a-z0-9-]{1,60}$/),
  id: z.uuid(),
  status: z.enum(["pending", "confirmed", "cancelled"]),
});
export const loginSchema = z.object({ email: text(100).optional(), password: z.string().min(1).max(200) });

const windowSchema = z.object({ day: z.number().int().min(0).max(6), start: time, end: time })
  .refine((w) => w.start < w.end, "Start time must be before end time");

export const siteSchema = z.object({
  slug,
  kind: z.enum(["doctor", "clinic", "hospital", "telemedicine"]),
  isDemo: z.boolean(),
  name: required(100, "Name"),
  tagline: text(200),
  about: text(2000),
  phone: text(20), whatsapp: text(20), email: text(100), address: text(300), mapQuery: text(200), calendlyUrl,
  timezone: text(60).refine((tz) => { try { new Intl.DateTimeFormat("en", { timeZone: tz }); return true; } catch { return false; } }, "Unknown timezone"),
  currency: z.string().regex(/^[A-Z]{3}$/),
  emergencyNumber: required(20, "Emergency number"),
  crisisLine: text(80),
  practitioners: z.array(z.object({
    id: slug, name: required(100, "Name"), specialty: text(100), qualifications: text(200),
    experienceYears: z.number().int().min(0).max(80), registration: text(100), bio: text(1500),
    photoUrl: z.union([z.literal(""), z.string().regex(/^(https:\/\/|\/)[^\s"']+$/, "Use an https:// or /path URL")]),
    departmentId: text(60),
    slotMinutes: z.number().int().min(5).max(240),
    availability: z.array(windowSchema).max(30),
    consultationTypes: z.array(z.object({ id: slug, label: required(80, "Label"), fee: z.number().min(0).max(1_000_000), mode: z.enum(["in-person", "video"]) })).min(1).max(12),
    profile: profileSchema.optional(),
  })).min(1).max(50),
  services: z.array(z.object({
    name: required(100, "Service name"),
    description: text(400),
    type: z.enum(["consultation", "procedure"]).optional(),
    preparation: text(800).optional(),
  })).max(40),
  departments: z.array(z.object({ id: slug, name: required(80, "Department"), description: text(400), keywords: z.array(text(40)).max(30) })).max(30),
  facilities: z.array(z.object({ name: required(80, "Facility"), description: text(300) })).max(30),
  showTestimonials: z.boolean(),
  testimonials: z.array(z.object({ name: text(80), text: text(400) })).max(12),
  ai: z.object({
    enabled: z.boolean(), greeting: text(300), instructions: text(1500),
    knowledge: z.array(z.object({ question: required(200, "Question"), answer: required(800, "Answer") })).max(60),
  }),
});
