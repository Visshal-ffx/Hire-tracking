# HireTrack – Responsive Layout Guidelines

| Control | Details |
| :--- | :--- |
| **Document ID** | `HT-UX-RESP-001` |
| **Task** | Task 03 – Website Wireframe & Interface Design |
| **Version** | `1.0` |
| **Breakpoints** | Desktop `1440px` · Laptop `1280px` · Tablet `768px` · Mobile `375px` |

---

## 1. Breakpoint & Grid Matrix

| Tier | Target Width | CSS Media / Tailwind | Container Max | Grid Cols | Gutter | Page Padding | Navigation Pattern |
| :--- | :-: | :--- | :-: | :-: | :-: | :-: | :--- |
| **Desktop** | `1440px` | `≥ 1280px` (`xl`) | `1280px` content | `12` | `24px` | `32px` | Fixed `240px` Sidebar + Topbar |
| **Laptop** | `1280px` | `1024px–1279px` (`lg`) | Fluid (`100%`) | `12` | `20px` | `24px` | Fixed `220px` Sidebar + Topbar |
| **Tablet** | `768px` | `768px–1023px` (`md`) | Fluid | `8` | `16px` | `20px` | Collapsible Drawer Sidebar + Topbar |
| **Mobile** | `375px` | `< 768px` (base) | Fluid | `4` | `12px` | `16px` | Hamburger Drawer + Compact Topbar |

## 2. Screen-by-Screen Responsive Behavior

| Screen | Desktop (`1440px`) / Laptop (`1280px`) | Tablet (`768px`) | Mobile (`375px`) |
| :--- | :--- | :--- | :--- |
| **01 Login & 02 Register** | Centered auth card (`440px–520px`) w/ split brand panel on `1440px` | Centered single card (`460px`) | Full-width padded card; `1-col` form fields |
| **03 Candidate Dashboard** | `4-col` KPI strip + `2-col` main (apps / interviews + recs) | `2-col` KPI strip + stacked sections | `1-col` stacked KPIs + card-list applications |
| **04 Job Listing** | Left filter sidebar (`260px`) + `2-col` job cards | Collapsible filter bar + `2-col` cards | Filter toggle drawer/panel + `1-col` full-width cards |
| **05 Job Details** | `8/4` split (description left, sticky summary/Apply right) | Stacked description + Apply card | `1-col` with full-width sticky bottom Apply CTA |
| **06 Application Form** | Centered `760px` card; `2-col` personal fields + step bar | Fluid `100%` card; `2-col` fields | `1-col` fields; compact stepper labels |
| **07 Recruiter Dashboard** | `4-col` KPI grid (2 rows = 8 KPIs + funnel) + `2-col` activity/interviews | `2-col` KPI grid + stacked funnel/list | `1-col` KPI stack + compact bars |
| **08 Pipeline Board** | Horizontal scrollable `7-column` Kanban (or full Table View) | `Table` default / scrollable Kanban | Stage dropdown selector + stacked candidate cards |
| **09 Interview Scheduling** | `7/5` split (calendar/upcoming list + schedule form) | Stacked upcoming list + modal/form | `1-col` agenda list + full-width schedule form |

## 3. Touch, Overflow & Typography Rules
- Minimum touch target on `< 768px`: **`44px × 44px`** for buttons, nav toggles, checkboxes, and action icons.
- Zero horizontal page overflow (`overflow-x: hidden` never used to mask broken layouts — fix inner widths/wrapping cleanly).
- Only the **Kanban Pipeline container** may scroll horizontally internally (`overflow-x: auto` with crisp scrollbar indicator).
- Prototype includes a live **Viewport Preview Switcher** (`1440px`, `1280px`, `768px`, `375px`) at the top toolbar so reviewers can inspect responsive framing directly!
