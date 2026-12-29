# Redesign Plan — MedSite to Premium International Healthcare

Companion to `PROJECT_AUDIT.md` (what is broken) and `DESIGN_SYSTEM.md` (the target spec). Nothing here has been implemented; all changes wait on approval.

## 1. Goal and constraints

- Transform the four site kinds + marketing page into one coherent **premium international healthcare brand**: institutional trust, editorial calm, one signature accent. Not a "green medical template" — most of the market sits in green; premium sits in ink blue + warm gold.
- **Preserve 100% of functionality**: booking flow, slot API, auth, dashboard, AI chat, tracking, JSON-LD, store abstraction, seed data. Redesign is tokens + component class work only. No changes to data models, APIs, or auth.
- The `data-theme` seam already exists; the redesign concentrates on CSS variables in `globals.css`, a small set of shared components (`chrome.tsx`, `sections.tsx`, `cta.tsx`, `button`), and the four template files' hero/section treatments.

## 2. Visual direction (decisions)

| Axis | Decision | Why |
|---|---|---|
| Palette | Ink navy `#12283F` + warm gold `#B0894C` + care teal `#2E6E63` on warm paper `#F6F4EF` | Distinct from every green healthcare site; gold = the "spend boldness here" accent |
| Type | Headings → **Spectral** (optical-sizing Garamond-style serif); body → **Inter** (kept) | Replaces the templated Playfair; Spectral reads editorial-international |
| Structure | Hairline `border-line` rules + `border-t-4` accent bars removed; sections on a 6/8 rhythm; no gradient blobs | Kills the "SaaS card kit" look; rules are information, not decoration |
| Signature | One gold moment per page: hero accent line + primary CTA. Everything else quiet navy/ink/paper | Restraint: boldness spent in one place |
| Kind expression | Same family, different accents: doctor = gold (personal), clinic = navy (institutional), hospital = teal (depth/urgency), telemedicine = bright teal (digital) | Differentiation without 4 separate brands |
| Dark mode | True palette: deep ink ground `#0B1626`, not green inversion | Dark is designed, not filtered |

## 3. Phases (each independently reviewable)

**Phase 1 — Token swap (globals.css only).** Replace `:root`, `.dark`, and all four `[data-theme]` variable blocks with the new palette; update `@theme inline` mappings (keep every shadcn token name). Update font vars: add Spectral, drop Playfair. *No component edits yet — the whole app re-skins in one diff.*

**Phase 2 — Shared components.** `chrome.tsx` (header, footer, demo banner), `sections.tsx` (`Section` banding, `Hours`), `cta.tsx`, `ui/button.tsx`, `ui/card.tsx` (drop default soft shadow; hairline borders), `ui/badge.tsx`. Swap ALL-CAPS micro-labels for sentence case; de-emphasize `SAMPLE` testimonials badge styling; emergency bar gets a solid, distinct urgent color (hospital kind uses red-ink band, not `bg-ink`).

**Phase 3 — Four templates + marketing page.** Rewrite hero treatments: no gradient blobs. Doctor = editorial two-column (portrait with hairline frame, arch radius kept only here as the one soft shape); clinic = ink band with stats in a ruleset table; hospital = deep teal hero with a single gold rule + emergency bar; telemedicine = bright hero with a real "video consult" frame mock. Marketing `/` page: drop 01/02/03 numbered cards, use a clean directory grid with one featured card. All heroes open with the most characteristic thing: hospital → emergency line; doctor → the doctor, big; clinic → scale/numbers; telemedicine → the video frame.

**Phase 4 — Booking + dashboard polish.** `BookingForm`: restyle calendar/slot chips to the new tokens (gold selected state, hairline grid), sticky footer bar matches. Dashboard: header/nav to brand tokens. No logic changes.

**Phase 5 — Cleanup + verify.** Rename `dashbaord` folder to `dashboard` (add redirect to old path). Replace placeholder image usage with an image system (aspect, `loading`, tint overlay). Run `npm run typecheck`, `npm run build`. Screenshot pass in browser (light + dark, all 4 kinds, mobile 390px).

## 4. What does not change

- `src/lib/**` (data, auth, booking logic, AI, validation), `src/types/**`, API routes, `supabase/` schema, seed structure (copy can stay fictional; visual disclaimer styling may soften).
- Component APIs: same props on `SiteShell`, `Section`, `BookingForm`, `CtaRow` — templates keep compiling after the token swap.
- All a11y behavior: focus rings, `aria-live`, reduced-motion, scroll margins.

## 5. Explicit rejections (defaults not taken)

- No cream + terracotta (Anthropic-accent tell). No near-black + acid green. No broadsheet hairline-only look (we use rules *with* comfortable spacing). No ALL-CAPS eyebrows, no middle-dot meta strings, no `→` in button text, no tinted near-black backgrounds. No numbered cards except where content is genuinely a sequence (telemedicine "how it works" keeps its 1–4 numbering — it is a real sequence).

## 6. Open questions for approval

1. Keep Spectral, or prefer a sans display (e.g. a tight neo-grotesk) for headings? Serif was chosen for editorial premium feel.
2. Is renaming `dashbaord` → `dashboard` acceptable (public URL change + redirect)?
3. One global premium brand for MedSite's marketing page, or should it stay neutral "chooser" chrome?
