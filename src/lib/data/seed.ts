import type { AvailabilityWindow } from "@/types/doctor";
import type { Site } from "@/types/site";

/** ALL CONTENT BELOW IS FICTIONAL DEMO DATA. Phone numbers are deliberately unreachable. */
const hours = (
  days: number[],
  ...ranges: [string, string][]
): AvailabilityWindow[] =>
  days.flatMap((day) => ranges.map(([start, end]) => ({ day, start, end })));

const contactUS = {
  phone: "+1 555 010 1200",
  whatsapp: "+15550101200",
  timezone: "America/New_York",
  currency: "USD",
  emergencyNumber: "911",
  crisisLine: "988 Suicide & Crisis Lifeline",
};

const contactCA = {
  phone: "+1 416 555 0148",
  whatsapp: "+14165550148",
  timezone: "America/Toronto",
  currency: "CAD",
  emergencyNumber: "911",
  crisisLine: "988 Suicide Crisis Helpline",
};

export const seedSites: Site[] = [
  {
    ...contactUS,
    slug: "carter-family-care",
    kind: "doctor",
    isDemo: true,
    name: "Dr. Emily Carter Family Care (Demo)",
    tagline: "Thoughtful primary care for every stage of life.",
    about:
      "This fictional US family practice demonstrates how an individual practice can introduce its services. Dr. Carter's demo practice focuses on preventive care, everyday health concerns and long-term condition management.",
    email: "hello@carterfamily.example",
    address: "120 Sample Avenue, Boston, MA 02108 (demo address)",
    mapQuery: "Boston, MA",
    practitioners: [
      {
        id: "emily-carter",
        name: "Dr. Emily Carter (Demo)",
        specialty: "Family Medicine",
        qualifications:
          "MD, Family Medicine (fictional demo qualification; not real)",
        experienceYears: 14,
        registration: "DEMO-REG-US-0001 (not a real registration)",
        bio: "Fictional family physician used for demonstration.",
        photoUrl: "/doctor-1.jpg",
        departmentId: "",
        slotMinutes: 20,
        availability: hours(
          [1, 2, 3, 4, 5],
          ["08:30", "12:30"],
          ["13:30", "17:30"],
        ),
        consultationTypes: [
          {
            id: "first-visit",
            label: "New patient visit",
            fee: 180,
            mode: "in-person",
          },
          {
            id: "follow-up",
            label: "Follow-up visit",
            fee: 95,
            mode: "in-person",
          },
        ],
        profile: {
          professionalTitle: "Family Medicine Physician (fictional demo)",
          specialties: ["Family Medicine"],
          skills: [],
          subspecialties: ["Preventive care (demo example)"],
          languages: ["English (demo example)", "Spanish (demo example)"],
          registrationCouncil: "Fictional demo licensing authority (not real)",
          clinicAffiliations: ["Dr. Emily Carter Family Care (Demo)"],
          education: [
            {
              qualification: "Bachelor of Science in Biology (fictional demo)",
              degree: "B.S. Biology (fictional sample)",
              institution:
                "Sample University (fictional; not a real institution)",
              university: "Sample University (fictional)",
              country: "United States (demo)",
              year: "2006",
              details:
                "Fictional sample data for layout demonstration only; not a real qualification.",
            },
            {
              qualification: "Doctor of Medicine (fictional demo)",
              degree: "M.D. (fictional sample; not a real degree)",
              institution: "Sample University School of Medicine (fictional)",
              university: "Sample University (fictional)",
              country: "United States (demo)",
              year: "2010",
              details:
                "Fictional sample data for layout demonstration only; not a real qualification.",
            },
          ],
          specializedTraining: [
            {
              qualification: "Family Medicine Residency (fictional demo)",
              degree: "Residency (fictional sample)",
              institution: "Sample Teaching Clinic (fictional)",
              university: "Sample University (fictional)",
              country: "United States (demo)",
              year: "2013",
              details:
                "Fictional sample training entry only; not a real training record.",
            },
            {
              qualification:
                "Community Primary Care Fellowship (fictional demo)",
              degree: "Fellowship (fictional sample)",
              institution: "Demo Institute for Primary Care (fictional)",
              university: "Sample University (fictional)",
              country: "United States (demo)",
              year: "2014",
              details:
                "Fictional sample training entry only; not a real fellowship.",
            },
          ],
          certifications: [
            {
              name: "Fictional sample CME record — not a real certificate",
              issuer: "Demo-only fictional organization",
              year: "2025",
              issueDate: "2025-03-01",
              status: "unverified",
            },
          ],
          experience: [
            {
              role: "Family Physician (fictional demo role)",
              organization: "Dr. Emily Carter Family Care (Demo)",
              period: "2018–Present",
              startDate: "2018-01-01",
              current: true,
              description:
                "Fictional position included only to demonstrate the portfolio timeline.",
              responsibilities: [
                "Example primary care responsibilities (demo only)",
              ],
            },
            {
              role: "Family Medicine Resident (fictional demo role)",
              organization: "Sample Teaching Clinic (fictional)",
              period: "2012–2018",
              startDate: "2012-01-01",
              endDate: "2018-01-01",
              description:
                "Fictional position included only to demonstrate the portfolio timeline.",
              responsibilities: [
                "Example supervised clinic duties (demo only)",
              ],
            },
          ],
          publications: [
            {
              title:
                "Example: Preventive Care Conversations in Family Practice (fictional demo; not a real paper)",
              journal:
                "Fictional Demo Journal of Community Health (not a real journal)",
              year: "2024",
              description:
                "Fictional placeholder for demonstrating a publication card. No real study, publication, DOI, or citation count is represented.",
            },
          ],
          caseStudies: [],
          achievements: [
            {
              title: "Fictional demo conference presentation — not real",
              category: "conference",
              organization: "Demo-only fictional organization",
              date: "2024-06-15",
              description:
                "Illustrative portfolio entry only; no real presentation took place.",
            },
            {
              title: "Sample community care recognition — fictional",
              category: "award",
              organization: "Demo-only fictional organization",
              date: "2023-10-01",
              description:
                "Fictional recognition entry for layout demonstration; no real award was received.",
            },
            {
              title: "Demo CME participation example — no real credit",
              category: "cme",
              organization: "Demo-only fictional organization",
              date: "2024-05-01",
              description:
                "Sample entry only; this does not represent a completed activity or earned CME credit.",
            },
            {
              title: "Fictional professional membership example — not real",
              category: "membership",
              organization: "Demo-only fictional association",
              date: "2022-01-01",
              description:
                "Fictional membership placeholder; no real membership is claimed.",
            },
          ],
        },
      },
    ],
    services: [
      {
        name: "Primary care visits",
        description: "Assessment of everyday health concerns.",
      },
      {
        name: "Chronic condition follow-up",
        description:
          "Reviews for diabetes, hypertension and other long-term conditions.",
      },
      {
        name: "Annual wellness visits",
        description:
          "Preventive visits and age-appropriate screening guidance.",
      },
      {
        name: "Vaccination guidance",
        description: "Adult and routine immunization scheduling.",
      },
    ],
    departments: [],
    facilities: [
      {
        name: "On-site vaccination",
        description: "Routine vaccination appointments (demo).",
      },
      {
        name: "Accessible entrance",
        description: "Step-free access and accessible facilities (demo).",
      },
    ],
    showTestimonials: false,
    testimonials: [
      {
        name: "Sample patient A",
        text: "Example text: the visit felt welcoming and unhurried.",
      },
      {
        name: "Sample patient B",
        text: "Example text: booking online was quick and clear.",
      },
    ],
    ai: {
      enabled: true,
      greeting:
        "Hello! I can help with appointment times, fees and services. I am not a doctor.",
      instructions: "Warm and concise.",
      knowledge: [
        {
          question: "What should I bring to my visit?",
          answer:
            "Bring a photo ID, insurance card, medication list and relevant records.",
        },
        {
          question: "Do you accept insurance?",
          answer:
            "This fictional practice can provide a statement for reimbursement and does not verify real insurance coverage.",
        },
        {
          question: "Is parking available?",
          answer:
            "Paid parking is available in the nearby garage (demo information).",
        },
      ],
    },
  },
  {
    ...contactCA,
    slug: "maple-grove-clinic",
    kind: "clinic",
    isDemo: true,
    name: "Maple Grove Multispecialty Clinic (Demo)",
    tagline: "Connected care for families across Toronto.",
    about:
      "Maple Grove is a fictional Canadian multispecialty clinic created to demonstrate this template. It brings family medicine, cardiology and paediatrics together with on-site diagnostics.",
    email: "frontdesk@maplegrove.example",
    address: "45 Demo Avenue, Toronto, ON M5V 2T6 (demo address)",
    mapQuery: "Toronto, ON",
    practitioners: [
      {
        id: "olivia-martin",
        name: "Dr. Olivia Martin (Demo)",
        specialty: "Cardiologist",
        qualifications: "MD, FRCPC Cardiology — sample",
        experienceYears: 16,
        registration: "DEMO-REG-CA-0101",
        bio: "Fictional cardiologist.",
        photoUrl: "/doctor-2.jpg",
        departmentId: "cardiology",
        slotMinutes: 30,
        availability: hours([1, 3, 5], ["09:00", "14:00"]),
        consultationTypes: [
          {
            id: "consultation",
            label: "Cardiology consultation",
            fee: 220,
            mode: "in-person",
          },
          { id: "follow-up", label: "Follow-up", fee: 150, mode: "in-person" },
        ],
      },
      {
        id: "noah-tremblay",
        name: "Dr. Noah Tremblay (Demo)",
        specialty: "Paediatrician",
        qualifications: "MD, FRCPC Paediatrics — sample",
        experienceYears: 10,
        registration: "DEMO-REG-CA-0102",
        bio: "Fictional paediatrician.",
        photoUrl: "/doctor-3.jpg",
        departmentId: "paediatrics",
        slotMinutes: 20,
        availability: hours([1, 2, 3, 4, 5], ["09:00", "12:30"]),
        consultationTypes: [
          {
            id: "consultation",
            label: "Child consultation",
            fee: 180,
            mode: "in-person",
          },
          { id: "follow-up", label: "Follow-up", fee: 95, mode: "in-person" },
        ],
      },
      {
        id: "sophia-kim",
        name: "Dr. Sophia Kim (Demo)",
        specialty: "Family Medicine",
        qualifications: "MD, CCFP — sample",
        experienceYears: 12,
        registration: "DEMO-REG-CA-0103",
        bio: "Fictional family physician.",
        photoUrl: "/doctor-4.jpg",
        departmentId: "family-medicine",
        slotMinutes: 15,
        availability: hours(
          [1, 2, 3, 4, 5],
          ["08:30", "13:00"],
          ["14:00", "18:00"],
        ),
        consultationTypes: [
          {
            id: "consultation",
            label: "Family medicine visit",
            fee: 145,
            mode: "in-person",
          },
          { id: "follow-up", label: "Follow-up", fee: 85, mode: "in-person" },
        ],
      },
    ],
    services: [
      {
        name: "Outpatient consultations",
        description: "Scheduled visits across all departments.",
      },
      { name: "Laboratory tests", description: "Specimen collection on site." },
      {
        name: "ECG and cardiac screening",
        description: "Arranged through the cardiology department.",
      },
      {
        name: "Child immunization",
        description: "Scheduled through paediatrics.",
      },
    ],
    departments: [
      {
        id: "family-medicine",
        name: "Family Medicine",
        description: "First point of contact for adults and families.",
        keywords: [
          "fever",
          "cold",
          "cough",
          "stomach",
          "diabetes",
          "pressure",
          "tired",
          "headache",
          "family",
        ],
      },
      {
        id: "cardiology",
        name: "Cardiology",
        description: "Heart and circulation care.",
        keywords: ["heart", "cardiac", "palpitation", "cholesterol", "ecg"],
      },
      {
        id: "paediatrics",
        name: "Paediatrics",
        description: "Care for infants, children and teenagers.",
        keywords: [
          "child",
          "baby",
          "infant",
          "kid",
          "son",
          "daughter",
          "vaccine",
          "vaccination",
        ],
      },
    ],
    facilities: [
      {
        name: "Specimen collection lab",
        description: "Routine blood and urine tests (demo).",
      },
      {
        name: "12-lead ECG",
        description: "Recorded and reviewed by clinic doctors (demo).",
      },
      {
        name: "Vaccination room",
        description: "Temperature-controlled vaccine storage (demo).",
      },
      {
        name: "Accessible entrance",
        description: "Ramp and elevator access to all consulting rooms (demo).",
      },
    ],
    showTestimonials: false,
    testimonials: [],
    ai: {
      enabled: true,
      greeting:
        "Welcome to Maple Grove. I can help you find a department, check timings or book. I am not a doctor.",
      instructions:
        "Act as a courteous front desk. If unsure, offer to pass the question to clinic staff.",
      knowledge: [
        {
          question: "Do I need an appointment or can I walk in?",
          answer:
            "Appointments are recommended. Walk-ins are seen when a clinician is available.",
        },
        {
          question: "When are lab samples collected?",
          answer:
            "Monday to Friday, 7:30 AM to 11:00 AM. Ask the front desk whether your test requires fasting.",
        },
        {
          question: "What payment methods are accepted?",
          answer:
            "Interac debit, major credit cards and cash (demo information).",
        },
      ],
    },
  },
  {
    ...contactUS,
    slug: "northstar-regional-hospital",
    kind: "hospital",
    isDemo: true,
    name: "Northstar Regional Hospital (Demo)",
    tagline: "Connected expertise for every stage of care.",
    about:
      "Northstar is a fictional regional hospital used to demonstrate coordinated specialty care, a searchable medical team and a clear path to appointments. All services, clinicians, credentials and facilities shown here are illustrative only.",
    email: "hello@northstarhospital.example",
    address: "80 Sample Street, Boston, MA 02108 (demo address)",
    mapQuery: "Boston, MA",
    practitioners: [
      {
        id: "samuel-lee",
        name: "Dr. Samuel Lee (Demo)",
        specialty: "Emergency Medicine",
        qualifications: "MD, Emergency Medicine — sample",
        experienceYears: 18,
        registration: "DEMO-REG-US-0301 (not a real registration)",
        bio: "Fictional emergency medicine physician. For a medical emergency, call emergency services rather than booking online.",
        photoUrl: "/doctor-1.jpg",
        departmentId: "emergency",
        slotMinutes: 30,
        availability: hours([1, 2, 3, 4, 5], ["09:00", "15:00"]),
        consultationTypes: [
          {
            id: "follow-up",
            label: "Scheduled follow-up",
            fee: 150,
            mode: "in-person",
          },
        ],
      },
      {
        id: "nina-patel",
        name: "Dr. Nina Patel (Demo)",
        specialty: "Cardiology",
        qualifications: "MD, Cardiology — sample",
        experienceYears: 15,
        registration: "DEMO-REG-US-0302 (not a real registration)",
        bio: "Fictional cardiologist providing planned outpatient consultations.",
        photoUrl: "/doctor-2.jpg",
        departmentId: "cardiology",
        slotMinutes: 30,
        availability: hours([1, 3, 5], ["09:00", "14:00"]),
        consultationTypes: [
          {
            id: "consultation",
            label: "Cardiology consultation",
            fee: 210,
            mode: "in-person",
          },
        ],
      },
      {
        id: "elena-ruiz",
        name: "Dr. Elena Ruiz (Demo)",
        specialty: "Orthopaedics",
        qualifications: "MD, Orthopaedic Surgery — sample",
        experienceYears: 12,
        registration: "DEMO-REG-US-0303 (not a real registration)",
        bio: "Fictional orthopaedic surgeon for the hospital website demonstration.",
        photoUrl: "/doctor-3.jpg",
        departmentId: "orthopaedics",
        slotMinutes: 30,
        availability: hours([2, 4], ["10:00", "16:00"]),
        consultationTypes: [
          {
            id: "consultation",
            label: "Orthopaedic consultation",
            fee: 190,
            mode: "in-person",
          },
        ],
      },
    ],
    services: [
      {
        name: "Emergency care",
        description:
          "Emergency department information and urgent in-person assessment. For an emergency, call 911.",
      },
      {
        name: "Specialty consultations",
        description: "Scheduled outpatient visits across hospital departments.",
      },
      {
        name: "Diagnostic imaging",
        description: "Imaging appointments arranged by a treating clinician.",
      },
      {
        name: "Surgical services",
        description:
          "Planned procedures and coordinated pre- and post-operative care.",
      },
    ],
    departments: [
      {
        id: "emergency",
        name: "Emergency Medicine",
        description: "Emergency assessment and hospital-based urgent care.",
        keywords: ["emergency", "urgent", "injury"],
      },
      {
        id: "cardiology",
        name: "Cardiology",
        description: "Scheduled heart and circulation consultations.",
        keywords: ["heart", "cardiac", "cardiology"],
      },
      {
        id: "orthopaedics",
        name: "Orthopaedics",
        description: "Bone, joint and musculoskeletal specialty consultations.",
        keywords: ["bone", "joint", "orthopaedic", "orthopedic"],
      },
      {
        id: "diagnostics",
        name: "Diagnostics",
        description: "Imaging and diagnostic services arranged by a clinician.",
        keywords: ["imaging", "scan", "diagnostics"],
      },
    ],
    facilities: [
      {
        name: "Emergency department",
        description: "Open 24 hours for emergency care (demo information).",
      },
      {
        name: "Diagnostic imaging",
        description: "Imaging services available by clinician referral (demo).",
      },
      {
        name: "Inpatient care",
        description: "Medical and surgical inpatient units (demo).",
      },
      {
        name: "Accessible campus",
        description: "Step-free public entrances and visitor support (demo).",
      },
    ],
    showTestimonials: false,
    testimonials: [],
    ai: {
      enabled: true,
      greeting:
        "Welcome to Northstar Regional Hospital. I can help you find a department, learn about services or arrange a scheduled visit. I am not a medical professional.",
      instructions:
        "Be calm, clear and direct visitors with urgent concerns to emergency services.",
      knowledge: [
        {
          question: "What should I do in an emergency?",
          answer:
            "Call 911 or go to the nearest emergency department. Do not wait for a website reply.",
        },
        {
          question: "How do I find a specialist?",
          answer:
            "Browse the hospital's doctor directory, choose a profile and request a scheduled appointment.",
        },
        {
          question: "Are the doctors and services real?",
          answer:
            "No. This is a fictional demonstration website; all names, credentials, services, facilities and fees are samples.",
        },
      ],
    },
  },
  {
    ...contactCA,
    slug: "northstar-teledermatology",
    kind: "telemedicine",
    isDemo: true,
    name: "Northstar Tele-Dermatology (Demo)",
    tagline: "Secure virtual dermatology care across Ontario.",
    about:
      "A fictional Canadian online dermatology practice. It demonstrates booking, intake and follow-up for video consultations. Provincial licensing, availability and insurance coverage vary.",
    email: "care@northstarderm.example",
    address: "Virtual practice serving Ontario (demo)",
    mapQuery: "",
    practitioners: [
      {
        id: "ava-chen",
        name: "Dr. Ava Chen (Demo)",
        specialty: "Dermatologist",
        qualifications: "MD, FRCPC Dermatology — sample",
        experienceYears: 9,
        registration: "DEMO-REG-CA-0201 (not a real registration)",
        bio: "Fictional Canadian tele-dermatologist.",
        photoUrl: "/doctor-5.png",
        departmentId: "",
        slotMinutes: 20,
        availability: [
          ...hours([1, 2, 3, 4, 5], ["10:00", "14:00"], ["17:00", "20:00"]),
          ...hours([6], ["10:00", "13:00"]),
        ],
        consultationTypes: [
          { id: "video", label: "Video consultation", fee: 160, mode: "video" },
          {
            id: "follow-up",
            label: "Follow-up video visit",
            fee: 90,
            mode: "video",
          },
        ],
        profile: {
          specialties: [
            "General dermatology (sample)",
            "Acne and breakout care (sample)",
            "Hair and scalp concerns (sample)",
            "Pigmentation and sun care (sample)",
          ],
          skills: [
            "Virtual consultation workflow (sample)",
            "Patient-friendly education (sample)",
            "Follow-up planning (sample)",
          ],
          education: [
            {
              qualification: "Doctor of Medicine (MD) — sample only",
              institution: "Demo University (fictional)",
              year: "2012",
            },
          ],
          certifications: [
            {
              name: "FRCPC Dermatology — sample credential, not genuine",
              issuer: "Demo Certification Board (fictional)",
              year: "2017",
            },
          ],
          experience: [
            {
              role: "Teledermatology clinician (fictional)",
              organization: "Northstar Tele-Dermatology (Demo)",
              period: "2017–present",
              description:
                "Illustrative profile entry only; this is not a real practice or employment history.",
            },
          ],
          publications: [
            {
              title: "Virtual Dermatology Follow-up: A Sample Workflow",
              journal: "Demo Journal of Digital Care (fictional)",
              year: "2024",
              description:
                "Invented example citation for layout demonstration; not a published paper.",
            },
          ],
          caseStudies: [
            {
              title: "Sample virtual consultation journey",
              summary:
                "A fictional visitor requests an online appointment about a skin concern.",
              approach:
                "The demo flow illustrates appointment selection, a basic intake, and a follow-up step.",
              outcome:
                "Illustrative workflow only—not a real patient case, diagnosis, treatment, or clinical outcome.",
            },
          ],
        },
      },
    ],
    services: [
      {
        name: "Acne and breakout care",
        description: "Virtual review and care planning.",
      },
      {
        name: "Hair and scalp concerns",
        description: "Discussion of history and next steps.",
      },
      {
        name: "Pigmentation and sun care",
        description: "Consultation and prevention guidance.",
      },
      {
        name: "Follow-up reviews",
        description: "Check progress after an earlier consultation.",
      },
    ],
    departments: [],
    facilities: [],
    showTestimonials: false,
    testimonials: [],
    ai: {
      enabled: true,
      greeting:
        "Hi! I can explain how virtual consultations work and share general skin-health information. I am not a doctor.",
      instructions: "Friendly and clear. General prevention information only.",
      knowledge: [
        {
          question: "How does a video consultation work?",
          answer:
            "Book a slot, complete the secure intake and join from a private, well-lit location when the clinic sends your link.",
        },
        {
          question: "What do I need for the call?",
          answer:
            "A phone or computer with a camera, a stable internet connection and good daylight.",
        },
        {
          question: "How do I protect my skin from the sun?",
          answer:
            "Use broad-spectrum sunscreen, reapply outdoors, seek shade around midday and wear protective clothing.",
        },
      ],
    },
  },
];
