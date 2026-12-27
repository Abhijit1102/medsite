export interface Service {
  name: string;
  description: string;
  type?: "consultation" | "procedure";
  preparation?: string;
}
export interface ConsultationType { id: string; label: string; fee: number; mode: "in-person" | "video" }
/** day: 0 = Sunday ... 6 = Saturday. Times are 24h "HH:mm" in the site's timezone. */
export interface AvailabilityWindow { day: number; start: string; end: string }

export interface DoctorEducation {
  qualification: string;
  institution: string;
  year: string;
  degree?: string;
  university?: string;
  country?: string;
  details?: string;
}

export interface DoctorCertification {
  name: string;
  issuer: string;
  year: string;
  issueDate?: string;
  expiryDate?: string;
  certificateNumber?: string;
  documentUrl?: string;
  verificationUrl?: string;
  status?: "unverified" | "verified" | "expired";
}

export interface DoctorExperience {
  role: string;
  organization: string;
  period: string;
  description: string;
  startDate?: string;
  endDate?: string;
  current?: boolean;
  responsibilities?: string[];
}

export interface DoctorPublication {
  title: string;
  journal: string;
  year: string;
  description: string;
  publicationDate?: string;
  doi?: string;
  pubMedUrl?: string;
  googleScholarUrl?: string;
  externalUrl?: string;
  citationCount?: number;
  citationSourceUrl?: string;
  citationCheckedAt?: string;
}

export interface DoctorAchievement {
  title: string;
  category: "award" | "honor" | "conference" | "cme" | "membership" | "recognition";
  organization?: string;
  date?: string;
  description?: string;
}

export interface PractitionerProfile {
  specialties: string[];
  skills: string[];
  professionalTitle?: string;
  subspecialties?: string[];
  languages?: string[];
  registrationCouncil?: string;
  registrationVerificationUrl?: string;
  clinicAffiliations?: string[];
  orcidUrl?: string;
  education: DoctorEducation[];
  specializedTraining?: DoctorEducation[];
  certifications: DoctorCertification[];
  experience: DoctorExperience[];
  publications: DoctorPublication[];
  caseStudies: { title: string; summary: string; approach: string; outcome: string }[];
  achievements?: DoctorAchievement[];
}
export interface Practitioner {
  id: string;
  name: string;
  specialty: string;
  qualifications: string;
  experienceYears: number;
  registration: string;
  bio: string;
  photoUrl: string;
  departmentId: string;
  slotMinutes: number;
  availability: AvailabilityWindow[];
  consultationTypes: ConsultationType[];
  profile?: PractitionerProfile;
}
