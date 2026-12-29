# Design System — Premium International Healthcare

Target spec for the MedSite redesign. Implements via CSS variables in `src/app/globals.css` (Tailwind v4 `@theme inline`), no new dependencies.

## 1. Principles

1. **Institutional trust first.** The page must feel like a serious medical institution, then premium. Calm > flashy.
2. **One accent.** Gold is the single chromatic event per page (CTA + one rule). Navy, ink, and paper do the structural work.
3. **Rules are information.** Hairline borders and a top accent bar encode hierarchy. No decorative gradients, blobs, or numbered cards outside true sequences.
4. **Editorial type.** Serif display (Spectral) for headings gives the international magazine quality; Inter body keeps UI legibility. Two faces, clearly distinct.
5. **One family, four expressions.** Kinds differ by accent hue + radius + hero treatment, never by breaking the shared grid, scale, or voice.

## 2. Color

### Base palette (6 named values)

| Token | Light | Dark | Role |
|---|---|---|---|
| `--ink` | `#12283F` (ink navy) | `#0B1626` (deep ink ground) | Headings, emergency bands, footer |
| `--paper` | `#F6F4EF` (warm paper) | `#0B1626` | Page background |
| `--surface` | `#FFFFFF` | `#101D31` | Cards, header |
| `--line` | `#E3DFD5` (hairline) | `#24364E` | Borders, dividers |
| `--muted` | `#5A6B7F` | `#8DA2BA` | Secondary text |
| `--gold` | `#B0894C` | `#D3A863` | The accent: CTA, one rule, focus |

### Per-kind brand (light / dark)

| Kind | `--brand` | `--brand-fg` | `--brand-soft` | `--radius-card` | Expression |
|---|---|---|---|---|---|
| doctor | `#B0894C` gold | `#FFFFFF` | `#F4EBDD` | `0.75rem` | Personal, warm; arch portrait is the one soft shape |
| clinic | `#12283F` navy | `#FFFFFF` | `#EAEFF5` | `0.25rem` | Institutional; square-ish, rules-heavy |
| hospital | `#2E6E63` care teal | `#FFFFFF` | `#E4EEEB` | `0.375rem` | Depth; urgent red-ink emergency bar (`#8A2F2F` light / `#A84545` dark) replaces `bg-ink` band |
| telemedicine | `#2E8C8C` bright teal | `#FFFFFF` | `#DFEEEC` | `0.625rem` | Digital calm; bright hero frame |

Dark variants: brand colors brighten ~20% (doctor `#D3A863`, clinic `#7FA8D9`, hospital `#5FB3A4`, telemedicine `#5FD0C8`); `--brand-soft` becomes `color-mix(in oklch, brand 18%, paper)`; `--ink` dark = `#DDE7F2` (light-on-dark text).

### shadcn mapping

Keep every token name from the current `@theme inline` block; remap: `--primary` → `--brand`, `--destructive` → emergency red (`#8A2F2F` light / `#C86A6A` dark), chart palette → [brand, gold, ink, teal, muted].

## 3. Type

| Role | Face | Size / weight | Notes |
|---|---|---|---|
| Display H1 (hero) | Spectral, optical auto | 48–72px, 500, `letter-spacing: -0.01em` | Replaces Playfair; load `next/font/google` Spectral with opsz axis |
| H2 section | Spectral | 32–40px, 500 | `text-wrap: balance` kept |
| H3 card | Inter | 18px, 600 | Cards use sans — serif reserved for page/section headings |
| Body | Inter | 16px / 1.6 | Line length capped at `max-w-[65ch]` (serif prose 70ch) |
| UI labels | Inter | 13–14px, 500, **sentence case** | Kills ALL-CAPS tracked labels (calendar day names excepted — 11px is the floor, no smaller) |

Scale step: 1.25 (13 / 16 / 20 / 25 / 31 / 40 / 50 / 63). No `font-bold` (700) in headings — Spectral 500 is the premium move.

## 4. Layout

- Grid: 12-col, `max-w-6xl` (1152px) content, 20px gutter. Section rhythm: `py-20` desktop / `py-14` mobile, no alternating band backgrounds by default — sections separated by `border-t border-line` hairlines on `--paper`. `--surface` cards float on paper.
- Alignment: left-aligned content everywhere (no centered heroes). Hero exception: hospital stats table is a centered ruleset on a full-bleed teal band.
- Hero formulas (one per kind, no gradients):
  - doctor: split 7/5 — text left, portrait right (4/5, `rounded-t-[10rem]` arch, 1px `--line` frame); gold rule above H1.
  - clinic: full-bleed `--ink` band, white text, stats as a 4-cell rules table with hairline dividers (no cards).
  - hospital: full-bleed teal band, gold rule + H1, emergency bar above (`#8A2F2F` solid, white text, phone tel-link).
  - telemedicine: bright paper hero, large video-frame mock (16/9, `--line` border, play glyph) right, text left.
- Marketing `/`: header + one-line value prop + directory grid of 4 kind cards (hairline, hover = gold underline, no transform-on-hover cards).

## 5. Component tokens

- `Card`: `border border-line bg-surface rounded-(--radius-card)` — **no shadow** by default; hover shadow allowed only on interactive doctor cards.
- `Button`: primary = `--brand` bg / `--brand-fg`; focus ring = 2px `--gold` offset 2px (replaces 3px green outline). Secondary = transparent, 1px `--line`, ink text.
- `Badge`: pill, `--brand-soft` bg / `--brand` text; status "verified" uses gold check, unverified uses muted (green-100/800 badges retired).
- Emergency: solid urgent band, `--destructive` bg, white text, `tel:` link. Never `bg-ink`.
- Slots (booking): chip `rounded-(--radius-card) border-line`; selected = `--brand` bg + `--brand-fg` + 1px gold inset ring.

## 6. Motion (reduced-motion respected)

One page-load moment: hero text + portrait fade-up 300ms, staggered 80ms. Hover: gold underline sweep on links (150ms). Nothing else animates. `prefers-reduced-motion: reduce` → all off (existing guard extended).

## 7. Accessibility floor (kept + raised)

- Focus: 2px gold ring, visible on paper and ink.
- Contrast: ink-on-paper 13.4:1; gold CTA text uses `--brand-fg` white (gold bg ≈ 4.6:1 — passes AA for large text only; CTA font is 18px+).
- Labels: sentence case, ≥11px. `aria-live` on slot calendar kept. Icons stay `aria-hidden` with visible text.

## 8. Migration notes

- Single-file token diff in `globals.css` (Phase 1) re-skins everything; then component class edits (Phases 2–4) as the plan lists.
- Hardcoded hex in templates (`bg-[linear-gradient(...)]` etc.) replaced by `bg-brand` / `bg-ink` utilities — grep list: `hospital-template.tsx`, `clinic-template.tsx`, `telemedicine-template.tsx`, `doctor-template.tsx`, `page.tsx`.
- Fonts: `layout.tsx` swaps `Playfair_Display` → `Spectral` (add `axes: [opsz]`); Inter stays.
