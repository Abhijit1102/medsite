# MedSite

MedSite is a configurable healthcare website platform for doctors, clinics, hospitals, and virtual care teams. It includes appointment requests, a staff dashboard, Supabase storage, email notifications, and a cautious AI assistant.

![MedSite demo](./medsite.gif)

## Features

- Distinct doctor, clinic, hospital, and telemedicine website templates
- Patient appointment requests with slot availability and conflict prevention
- Demo and Supabase-backed appointment storage
- Admin dashboard for bookings, site content, practice details, and assistant behavior
- Calendly scheduling links and optional WhatsApp contact actions
- Public credential uploads for approved PDF and image files
- AI assistants with provider-level streaming, keyword safety rules, PII redaction, and knowledge-base fallback
- Email notices for staff when new appointments or contact requests arrive
- Responsive Next.js UI with light and dark themes

## Built with

- Next.js 16 App Router
- React 19 and TypeScript
- Tailwind CSS and shadcn-style components
- Zod and React Hook Form
- Supabase for database, authentication, and public credential storage
- Gemini or OpenAI-compatible AI providers

## Demo routes

| Route | What it is |
|---|---|
| `/` | Platform landing page and demo gallery |
| `/doctor/carter-family-care` | Individual doctor demo |
| `/clinic` | Clinic directory |
| `/clinic/maple-grove-clinic` | Multispecialty clinic demo |
| `/hospital` | Hospital directory |
| `/hospital/northstar-regional-hospital` | Multispecialty hospital demo |
| `/hospital/northstar-regional-hospital/doctors/samuel-lee` | Individual hospital doctor profile |
| `/online-doctor/northstar-teledermatology` | Online dermatologist demo |
| `/dashboard` | Protected admin panel |

All demo content is fictional. Phone numbers are deliberately unreachable. Dynamic doctor, clinic, hospital, and telemedicine routes are shared through the same booking, contact, AI, and dashboard foundations.

## Local setup

Node.js 20.9 or newer is required.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. Set `ADMIN_PASSWORD` to at least 8 characters to access `/dashboard`.

Without external keys, bookings are saved to `.data/db.json` and assistants answer from each site's knowledge base in basic mode.

For a production build:

```bash
npm run build
npm start
```

## Configuration

Copy `.env.example` to `.env.local` and configure only the integrations you need.

| Variable | Purpose |
|---|---|
| `ADMIN_PASSWORD` | Required password for dashboard access |
| `SESSION_SECRET` | Recommended secret for signed admin sessions |
| `GEMINI_API_KEY` | Enables the Gemini assistant |
| `OPENAI_API_KEY` | Enables OpenAI or an OpenAI-compatible assistant |
| `OPENAI_MODEL` | Overrides the OpenAI model |
| `OPENAI_BASE_URL` | Overrides the OpenAI-compatible API base URL |
| `SUPABASE_URL` | Enables Supabase-backed storage |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase API key |
| `SUPABASE_ANON_KEY` | Enables Supabase Auth sign-in |
| `ADMIN_EMAILS` | Comma-separated dashboard sign-in emails |
| `SUPABASE_CREDENTIALS_BUCKET` | Public bucket for approved credential files |
| `RESEND_API_KEY` | Enables staff email notifications |
| `NOTIFY_FROM_EMAIL` | Sender address for notifications |
| `NOTIFY_TO_EMAIL` | Staff notification recipient |
| `PRIMARY_SITE` | Optional single-client deployment, such as `doctor/dr-example` |

Keep API keys and passwords in a private local environment file or your deployment's secret manager. Never commit populated credentials.

## AI assistant

Set `GEMINI_API_KEY`, or set `AI_PROVIDER=openai` with `OPENAI_API_KEY` and optionally `OPENAI_MODEL`. For an OpenAI-compatible API, set `OPENAI_BASE_URL` to its API base URL; MedSite calls `/chat/completions` from that base. API keys stay on the server.

Assistant implementation is in `src/lib/ai/`: each site type has a prompt, a streaming provider, safety rules, and a fallback.

**Before real patients use it, review the provider's terms.** Google's Gemini API terms include:
- do not allow use in clinical practice or to give medical advice;
- do not allow apps directed at, or likely to be used by, under-18s;
- let Google use prompts from the free tier to improve its products, so use a billing-enabled project.

Safety measures, and their limits:
- Emergency, self-harm, medication, report, and diagnosis questions get fixed replies without calling the AI.
  These are keyword rules, mainly English. They will miss some phrasings and Indian languages.
- Emails and phone numbers are stripped before text is sent. Names cannot be reliably detected.
- The model is instructed not to diagnose or prescribe. Model output is not filtered. Test with real questions first.

## Supabase (required for real bookings)

1. Create a Supabase project and run `supabase/schema.sql` in the SQL editor.
2. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
3. For email sign-in, create users in Supabase Auth and set `SUPABASE_ANON_KEY` and `ADMIN_EMAILS`.

The database has a unique index that rejects double bookings. Demo preview appointment statuses are stored separately and never create bookings or reserve slots.

For doctor credential uploads, create a public Supabase Storage bucket containing only files approved for public display, then set `SUPABASE_CREDENTIALS_BUCKET`. Uploads are admin-only and limited to 5 MB PDF, JPEG, PNG, or WebP files. Do not upload private records or documents that should not be publicly accessible.

To offer Calendly alongside the built-in appointment form and WhatsApp, save the practice's HTTPS Calendly event URL in the dashboard profile. The site validates Calendly links and only shows the scheduling option when configured.

## Email

Set `RESEND_API_KEY`, `NOTIFY_FROM_EMAIL`, `NOTIFY_TO_EMAIL`. Staff get a notice without patient details.
Patients are not emailed or messaged automatically: staff contact them after changing the status.

## A new client

1. Copy this project and edit `src/lib/data/seed.ts`, keeping only the client's site. Set `isDemo: false`.
2. Set `PRIMARY_SITE=doctor/<slug>`, `clinic/<slug>`, `hospital/<slug>` or `telemedicine/<slug>`.
3. Use a separate Supabase project and deployment per client. Any admin sees every site in a deployment.
4. Fine-tune text, fees, hours and the assistant in `/dashboard`. Saved edits override `seed.ts`.
5. Put photos in `public/` and enter `/photo.jpg` as the photo URL.

Keep API keys and passwords in a private local environment file or your deployment's secret manager. Never commit populated credentials; rotate any key that has been exposed.

## Deploy (Vercel or any Node host)

Push to Git, import the project, add the environment variables, and deploy. On Vercel, Supabase is required because the file system is not persistent. Serve over HTTPS.

## Before going live in India

This is a checklist to confirm with a lawyer, not legal advice.

- National Medical Commission advertising guidelines (reported as issued 6 October 2026) restrict testimonials,
  "best" claims and offers. Testimonials are off by default. The demo ones are labelled SAMPLE.
- DPDP Rules: most duties are due from May 2027. Add a privacy notice, a retention period and a way to delete data
  (none of these are built yet).
- Online consultations must follow the Telemedicine Practice Guidelines.

## Not included
Live video, patient messaging (placeholder only), payments, patient accounts, automatic patient reminders,
leave or holiday dates, data export or deletion, and adding or removing doctors from form fields (use "All content").
Rate limiting is in memory, so it applies per server instance.

## Tests

```bash
npm run typecheck
npm run build
ADMIN_PASSWORD=test-password-123 npm start      # terminal 1, on a throwaway copy
node tests/smoke.mjs http://localhost:3000      # terminal 2
```
