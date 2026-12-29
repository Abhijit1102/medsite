# Project Audit — MedSite (medsite-mvp v0.1.0)

Snapshot date: 2026-12-29. Read-only audit. No source files were modified.

## 1. Stack and architecture

| Layer | What is installed / in use |
|---|---|
| Framework | Next.js **16.5.3**, App Router, `src/app`, Turbopack (`next.config.ts` sets `turbopack.root`). Note: this Next.js version has breaking changes versus common training data — verify against `node_modules/next/dist/docs/` before writing code. |
| Language | TypeScript 5.9.3, React 19.3.1 |
| Styling | Tailwind CSS **4.3.5** (CSS-first config: `@import "tailwindcss"` + `@theme inline` in `src/app/globals.css`, no `tailwind.config.js`), `tw-animate-css`, `@tailwindcss/postcss` |
| UI kit | shadcn/ui pattern (`components.json` present) + `radix-ui` (single package), `class-variance-authority`, `lucide-react` |
| Fonts | `next/font/google`: Inter (body) + Playfair Display (headings), latin subset, `display: swap` |
| Forms / validation | `react-hook-form` + `zod` (`src/lib/validation/schemas.ts`) |
| Themes | `next-themes` (light/dark via `.dark` class) |
| Feedback | `sonner` (toasts) |
| Data | Pluggable store: `src/lib/db/file-store.ts` (JSON on disk) or `supabase-store.ts` (Postgres + RLS), chosen by env in `src/lib/db/index.ts:12`. Seed data in `src/lib/data/seed.ts` (4 fictional demo sites). |
| Auth | Cookie session (`admin_session`, HMAC-signed, 8 h) in `src/lib/auth.ts`; Supabase email/password auth when `SUPABASE_URL` + `SUPABASE_ANON_KEY` + `ADMIN_EMAILS` are set; else `ADMIN_PASSWORD` fallback. |

## 2. Routes (public)

| Route | Purpose |
|---|---|
| `/` | MedSite marketing/chooser page (force-dynamic; lists demo sites) |
| `/clinic`, `/clinic/[slug]` | Clinic directory + `ClinicTemplate` |
| `/doctor/[slug]`, `/doctor/[slug]/[practitionerId]` | `DoctorTemplate` (single- and multi-practitioner) |
| `/doctor/[slug]/dashbaord` | **Typo in folder name** — doctor dashboard alias (route is misspelled "dashbaord") |
| `/hospital`, `/hospital/[slug]` | `HospitalTemplate` |
| `/hospital/[slug]/doctors/[practitionerId]` | `HospitalDoctorProfile` |
| `/online-doctor/[slug]`, `/online-doctor/[slug]/[section]` | `TelemedicineTemplate` + `ProfileSection` (expertise/credentials/publications/case-studies) |
| `/dashboard`, `/dashboard/login` | Staff area: login, overview, appointments, site editor, practice AI assistant |

API routes: `/api/appointments` (POST, public booking), `/api/slots` (GET), `/api/doctor/[slug]/appointments` (PATCH, staff), `/api/admin/*` (login, site PUT, credential upload, demo-appointments, admin AI), `/api/ai` (public chat), `/api/contact`, `/api/events` (analytics events).

## 3. Component architecture

- `SiteShell` (`src/components/shared/chrome.tsx`) is the multi-tenant chrome: sets `data-theme={site.kind}` on a wrapper, renders sticky header, demo banner, footer, `StickyCta`, conditional `ChatWidget`, analytics `PageView`/`TrackedLink`.
- Four page templates compose shared pieces: `Section`, `Hours`, `Testimonials`, `BookingSection`, `ContactSection`, `MapEmbed` (`src/components/shared/sections.tsx`), `CtaRow`/`StickyCta` (`src/components/shared/cta.tsx`).
- Booking: `BookingForm` (calendar + live slot grid, tz-aware via `src/lib/booking/slots.ts`) and `PickButton` (dispatches a `pick-practitioner` window event the form listens for).
- Doctor profile is the richest template: education/training timelines, credential verification states, publication links gated to trusted citation sources, achievements, case studies, schema.org `Physician` JSON-LD (suppressed for demo sites).
- Telemedicine: video-call placeholder, "how it works" steps, pricing cards, secure-messaging not-yet-enabled notice.
- AI: per-kind assistants in `src/lib/ai/` (guard + redaction), `ChatWidget` with `MarkdownMessage`.
- Dashboard: `Dashboard` with tabs — overview, appointments, site editor (saves via `PUT /api/admin/site`), professional fields, practice AI assistant.

## 4. Current design system (as implemented)

- One oklch green hue family for **all four site kinds**; they differ only in green shade (`#166534` doctor / `#15803d` clinic / `#047857` hospital / `#16a34a` telemedicine) and border radius (`1rem / .375rem / .5rem / 1.5rem`). Dark mode swaps to bright greens (`#4ade80` family).
- Fonts: Playfair Display for all `h1–h3` (serif, high-contrast), Inter for body.
- Light base is green-tinted: background `oklch(0.985 0.012 145)`, page `#f7fcf8`, ink `#143225`.
- Radii: `rounded-card` + heavy `rounded-2xl`/`rounded-3xl` usage; `Card` from shadcn.
- Hero treatments: green radial-gradient blobs on doctor & telemedicine (`circle at 78% 22%` style), one linear gradient on hospital, flat `bg-brand` on clinic.
- Recurring devices: `border-t-4 border-t-brand` card accents, 4/5 portrait with `rounded-t-[12rem]` arch, green-500 pulse dots, ALL-CAPS `tracking-wide` micro-labels (calendar day names, slot groups, achievement categories), numbered 01/02/03 cards on the marketing page, alternating `bg-surface` / `bg-brand-soft` section bands.

## 5. Design weaknesses

1. **No brand differentiation between kinds.** Same hue for doctor, clinic, hospital, telemedicine. Only shade + radius change. A premium "international healthcare" set should read as one brand family with four distinct expressions.
2. **Default "SaaS card kit".** Content is chopped into identical rounded cards with one radius everywhere and soft shadows; green gradient washes decorate the heroes. This is exactly the generic look a premium client would reject.
3. **Generic serif pairing.** Playfair Display is the most-used AI-serif tell. Combined with Inter it reads template, not premium.
4. **Green-on-green palette.** Tinted background + green surface + green accents leaves no chromatic room for trust signals (urgency, verified, premium tiers). Emergency bands use `bg-ink` (dark green), which muddles with the brand green.
5. **Template-tell devices everywhere.** ALL-CAPS tracked labels, middle-dot meta strings, gradient blob heroes, numbered cards on the marketing page, `SAMPLE` badge on testimonials, stacked demo-disclaimer banners. Individually fine; together they read generated.
6. **Weak typographic hierarchy.** Headings are `font-bold`/`font-semibold` at 4xl–6xl with `tracking-tight` only; no display scale, no optical sizing, no deliberate weight/width play. Body line lengths occasionally exceed 80 chars (`max-w-3xl` / `max-w-4xl` prose blocks).
7. **Images are placeholders.** `/doctor-1..5`, `/hospital-1..2` are stock files; the telemedicine "video preview" is a portrait crop. No image system (aspect, tint, alt strategy).
8. **Route typo shipped.** `src/app/doctor/[slug]/dashbaord/` — misspelled folder, live in the URL surface.
9. **Inconsistent section rhythm.** Band backgrounds alternate by convention, not by a spacing/section system; several templates duplicate section code instead of reusing one `Section` rhythm.
10. **Dark mode is a green inversion, not a palette.** Dark theme = same greens brighter; no deep neutral ground, so dark mode looks like a filter rather than a designed theme.
11. **Marketing page tone.** "Explore websites" + demo chooser + 01/02/03 numbered cards reads as a tool demo, not a premium healthcare brand.
12. **Accessibility floor is decent but uneven.** Focus ring is a 3px solid outline (good); but `aria-hidden` icons paired with visually-hiding text patterns and uppercase micro-labels (harder to scan) are inconsistent; some `size-3` 12px labels in the emergency bar.

## 6. What is solid and must be preserved

- Multi-tenant theming via `data-theme` + CSS variables — the correct seam for a per-kind redesign.
- Complete booking flow (calendar, slot availability API, 409 conflict handling, tz-aware labels), auth/session security (timing-safe comparisons, RLS option), credential-verification honesty rules, citation-source gating, JSON-LD, analytics tracking, rate limiting.
- Data model (`Site`, `Practitioner` rich profiles) and store abstraction are theme-agnostic; none need to change.
- Accessibility baseline: reduced-motion guard, scroll-margin on sections, aria-live on slot states.

## 7. Risks for a visual redesign

- Tailwind v4 theme lives entirely in `globals.css` — retokening is one-file risk but must keep shadcn `@theme inline` mappings intact.
- Templates hardcode hex values in classes (`bg-[linear-gradient(...)]`, `#dcfce7` etc.) — retokening requires touching those files even though "no source changes" applies until approval.
- 4 kinds × 2 themes × (brand/ink/surface/soft) means 16–20 variables per kind must stay coherent.
- Next.js 16.5.3 is newer than training data: verify docs at `node_modules/next/dist/docs/` before implementation.
