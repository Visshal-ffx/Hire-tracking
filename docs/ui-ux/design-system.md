# HireTrack – Design System Specification

| Control | Details |
| :--- | :--- |
| **Document ID** | `HT-UX-DS-001` |
| **Task** | Task 03 – Website Wireframe & Interface Design |
| **Version** | `1.0` |
| **Target Stack** | React 18+ · Vite · TypeScript · Tailwind CSS (Figma-compatible token architecture) |
| **Figma Status** | **Not Connected** — Token & Auto Layout structure ready for direct Figma Variables import |

---

## 1. Visual Identity

- **Personality:** Crisp, trustworthy, modern B2B recruitment SaaS (inspired by clean HR platforms — calm neutral slate canvas, confident cobalt primary, clear semantic status pills, high readability).
- **Hierarchy Rules:** One primary CTA per screen header; clear `8px`/`16px`/`24px` whitespace rhythm; tabular numerals (`font-variant-numeric: tabular-nums`) on KPI metrics and tables.
- **Iconography:** Single-weight stroke icons (`1.75px` stroke, `16px` inline / `20px` nav / `24px` empty-state — Lucide-compatible inline SVGs in prototype).
- **Avoid:** Excessive gradients, neon palettes, oversized drop shadows, decorative clutter, dead/placeholder buttons.

---

## 2. Color System (WCAG 2.1 AA Verified Baseline)

| Category | Token Name | Hex | Tailwind Ref | Usage | Contrast vs. `#FFFFFF` |
| :--- | :--- | :--- | :--- | :--- | :-: |
| **Primary** | `--color-primary-700` | `#1D4ED8` | `blue-700` | Primary CTAs, active tabs, links, focus ring | `6.7:1` (AA/AAA) |
| **Primary Hover** | `--color-primary-800` | `#1E40AF` | `blue-800` | Hover / pressed primary actions | `8.6:1` |
| **Primary Soft** | `--color-primary-50` | `#EFF6FF` | `blue-50` | Active nav bg, selected card highlight | — |
| **Secondary** | `--color-secondary-700` | `#334155` | `slate-700` | Secondary buttons, icons, sidebar active text | `10.3:1` |
| **Secondary Soft** | `--color-secondary-100` | `#F1F5F9` | `slate-100` | Neutral badges, subtle chip bg | — |
| **Accent** | `--color-accent-600` | `#0F766E` | `teal-700` | Progress bars, profile completion, chart accents | `5.5:1` |
| **Accent Soft** | `--color-accent-50` | `#F0FDFA` | `teal-50` | Accent callouts, interview highlight tint | — |
| **Background** | `--color-bg-canvas` | `#F8FAFC` | `slate-50` | Main application canvas | — |
| **Surface** | `--color-surface-card` | `#FFFFFF` | `white` | Cards, modals, tables, inputs, topbar | — |
| **Surface Muted** | `--color-surface-muted` | `#F1F5F9` | `slate-100` | Table headers, skeleton loaders, sidebar hover | — |
| **Border Default** | `--color-border` | `#E2E8F0` | `slate-200` | Card edges, dividers, input borders | — |
| **Border Strong** | `--color-border-strong` | `#CBD5E1` | `slate-300` | Input hover/focus baseline, secondary buttons | — |
| **Text Primary** | `--color-text-primary` | `#0F172A` | `slate-900` | Headings, KPI numbers, primary table cells | `17.8:1` |
| **Text Secondary** | `--color-text-secondary` | `#475569` | `slate-600` | Subtitles, metadata, form helper text | `7.6:1` |
| **Text Muted** | `--color-text-muted` | `#64748B` | `slate-500` | Placeholders, captions, disabled labels | `4.8:1` |
| **Success** | `--color-success` / bg | `#15803D` / `#F0FDF4` | `green-700` / `50` | `Selected`, `Published`, `Completed`, success toast | `5.1:1` |
| **Warning** | `--color-warning` / bg | `#B45309` / `#FFFBEB` | `amber-700` / `50` | `Under Review`, `Interview Scheduled`, soft conflict | `5.0:1` |
| **Error / Danger** | `--color-danger` / bg | `#B91C1C` / `#FEF2F2` | `red-700` / `50` | `Rejected`, `Cancelled`, validation errors, destructive | `6.5:1` |
| **Info** | `--color-info` / bg | `#0369A1` / `#F0F9FF` | `sky-700` / `50` | `Applied`, `Shortlisted`, info banners | `5.9:1` |
| **Disabled** | `--color-disabled-bg` / fg | `#E2E8F0` / `#94A3B8` | `slate-200` / `400` | Disabled buttons, locked inputs (`cursor: not-allowed`) | Non-interactive |

---

## 3. Typography System

- **Primary Font:** `Inter`, fallback `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` (zero offline failure risk).
- **Monospace Font:** `"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace` (job codes `HT-JOB-0001`, IDs).

| Style Token | Size | Line Height | Weight | Tracking | Usage |
| :--- | :-: | :-: | :-: | :-: | :--- |
| `display-kpi` | `28px` | `34px` | `700` | `-0.02em` | Dashboard KPI counters (`tabular-nums`) |
| `heading-1` | `24px` | `32px` | `700` | `-0.015em` | Page titles |
| `heading-2` | `18px` | `26px` | `600` | `-0.01em` | Section / modal / auth titles |
| `heading-3` | `15px` | `22px` | `600` | `0` | Card headers, job titles in lists |
| `body-base` | `14px` | `20px` | `400` | `0` | Descriptions, tables, paragraphs |
| `body-medium` | `14px` | `20px` | `500` | `0` | Buttons, nav links, field labels |
| `label-sm` | `13px` | `18px` | `500` | `0` | Secondary labels, filter chips |
| `caption` | `12px` | `16px` | `500` | `+0.01em` | Status badges, timestamps, helper/error text |
| `mono-code` | `12px` | `16px` | `500` | `0` | Job codes, reference IDs |

---

## 4. Spacing, Radius, Elevation & Motion

- **Spacing Scale (`4px` base):** `4`, `8`, `12`, `16`, `20`, `24`, `32`, `40`, `48`, `64px`.
- **Border Radius:** `sm: 6px` (inputs, buttons) · `md: 8px` (cards, tables, dropdowns) · `lg: 12px` (modals, auth card) · `pill: 9999px` (status badges, avatars).
- **Elevation:**
  - `shadow-xs`: `0 1px 2px rgba(15, 23, 42, 0.05)` (cards, buttons)
  - `shadow-md`: `0 4px 12px rgba(15, 23, 42, 0.08)` (dropdowns, popovers)
  - `shadow-lg`: `0 12px 32px rgba(15, 23, 42, 0.14)` (modals, drawers)
- **Motion:** Subtle `150ms–200ms ease-out` transitions for hover, focus rings, drawers, and toast entry; respect `prefers-reduced-motion: reduce`.

---

## 5. Planned Figma File Structure (Pages 01–12 Blueprint)

When Figma plugin/account authorization is granted, mirror these exact frames:

1. `PAGE 01 – Project Overview` (Cover, sprint metadata, SRS V1.0 references, assumptions)
2. `PAGE 02 – Design System` (Color, Type, Spacing, Radius, Elevation Variables)
3. `PAGE 03 – Components Library` (17 master components with Auto Layout & state variants)
4. `PAGE 04 – Candidate Authentication` (`Screen 01 Login`, `Screen 02 Register` + error states)
5. `PAGE 05 – Candidate Dashboard` (`Screen 03` + loading/empty states)
6. `PAGE 06 – Job Discovery` (`Screen 04 Listing`, `Screen 05 Details`)
7. `PAGE 07 – Job Application` (`Screen 06 Form`, review step, success confirmation)
8. `PAGE 08 – Recruiter Dashboard` (`Screen 07` — all 9 KPIs + 7-stage funnel)
9. `PAGE 09 – Candidate Management` (`Screen 08 Pipeline` — 7-stage board + list toggle + detail drawer)
10. `PAGE 10 – Interview Scheduling` (`Screen 09` — calendar/list + modal + conflict warning)
11. `PAGE 11 – Responsive Designs` (`1440px`, `1280px`, `768px`, `375px` key frames)
12. `PAGE 12 – User Flow and Prototype` (Linked interactive flows matching `user-flows.md`)

**Frame Naming Convention:** `<Role>/<ScreenNum>-<ScreenName>/<Breakpoint>-<State>` (e.g., `Candidate/03-Dashboard/1440-Default`, `Recruiter/08-Pipeline/768-Empty`).
