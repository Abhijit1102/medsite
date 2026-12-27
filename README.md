# MedSite

Configurable healthcare websites for doctors, clinics, hospitals and virtual care teams, with appointment requests, a dashboard and a cautious AI assistant.
Next.js (App Router), TypeScript, Tailwind CSS, shadcn-style components, Zod, React Hook Form.

| Route | What it is |
|---|---|
| `/` | Platform landing page and demo gallery |
| `/doctor/carter-family-care` | Individual doctor demo |
| `/doctor/[slug]/[practitionerId]` | Individual doctor profile when a practice has multiple doctors |
| `/clinic` | Clinic directory |
| `/clinic/maple-grove-clinic` | Multispecialty clinic demo |
| `/hospital` | Hospital directory |
| `/hospital/northstar-regional-hospital` | Multispecialty hospital demo |
| `/hospital/northstar-regional-hospital/doctors/samuel-lee` | Individual hospital doctor profile |
| `/online-doctor/northstar-teledermatology` | Online dermatologist demo |
| `/dashboard` | Admin panel |

All demo content is fictional. Phone numbers are deliberately unreachable. Hospital, doctor, clinic and telemedicine websites have distinct visual themes while sharing the same booking, contact, AI and dashboard foundations.

## Run it
Needs Node 20.9 or newer.

```bash
npm install
cp .env.example .env.local   # set ADMIN_PASSWORD (8+ characters)
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
```

Without any keys: bookings are saved to `.data/db.json`, and the assistants answer from each site's knowledge base ("basic mode").

## AI
Set `GEMINI_API_KEY` (or `AI_PROVIDER=openai`, `OPENAI_API_KEY`, `OPENAI_MODEL`). To use an OpenAI-compatible API,
set `OPENAI_BASE_URL` to its API base URL (defaults to `https://api.openai.com/v1`); the app requests
`/chat/completions` from that base. Keys stay on the server.
Code is in `src/lib/ai/`: one prompt per assistant, a provider with streaming, safety rules and a fallback.

**Before real patients use it, read the provider's terms.** At the time of writing, Google's Gemini API terms:
- do not allow use in clinical practice or to give medical advice;
- do not allow apps directed at, or likely to be used by, under-18s (think twice for paediatric sites);
- let Google use prompts from the free tier to improve its products, so use a billing-enabled project.

Safety measures, and their limits:
- Emergency, self-harm, medication, report and diagnosis questions get fixed replies without calling the AI.
  These are keyword rules, mainly English. They will miss some phrasings and Indian languages.
- Emails and phone numbers are stripped before text is sent. Names cannot be reliably detected.
- The model is instructed not to diagnose or prescribe. Model output is not filtered. Test with real questions first.

## Supabase (required for real bookings)
1. Create a project and run `supabase/schema.sql` in the SQL editor. Existing projects should run it again to add the demo status table.
2. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
3. Optional sign-in by email: create a user in Supabase Auth, set `SUPABASE_ANON_KEY` and `ADMIN_EMAILS`.

The database has a unique index that rejects double bookings.
Demo preview appointment statuses are stored separately using the configured storage; they never create bookings or reserve slots.

For doctor credential uploads, create a public Supabase Storage bucket intended only for files approved for public display, then set `SUPABASE_CREDENTIALS_BUCKET` to its name. Uploads are admin-only and limited to 5 MB PDF, JPEG, PNG, or WebP files. Do not upload private records or documents that should not be publicly accessible.

To offer Calendly alongside the built-in appointment form and WhatsApp, save the clinic's HTTPS Calendly event URL in the dashboard profile. The site validates Calendly links and only shows the scheduling option when one is configured.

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
Push to Git, import the project, add the environment variables, deploy. On Vercel, Supabase is required
because the file system is not persistent. Serve over HTTPS.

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
