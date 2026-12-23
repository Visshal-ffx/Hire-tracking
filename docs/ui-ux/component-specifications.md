# HireTrack – Component Specifications

| Control | Details |
| :--- | :--- |
| **Document ID** | `HT-UX-COMP-001` |
| **Task** | Task 03 – Website Wireframe & Interface Design |
| **Version** | `1.0` |
| **Reference** | Tokens in [design-system.md](./design-system.md) |

---

## Reusable Component Library (17 Master Components)

| # | Component | Variants | States | Key Specs (Size / Radius / Behavior) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Button** | `Primary`, `Secondary`, `Ghost`, `Danger`, `Icon` | `Default`, `Hover`, `Focus`, `Active`, `Loading`, `Disabled` | Heights: `sm 32px`, `md 38px`, `lg 44px`; radius `6px`; `font-weight: 500`; visible `2px` focus ring (`#1D4ED8`) |
| 2 | **Input Field** | `Text`, `Email`, `Password` (show/hide toggle), `Phone`, `Number`, `Textarea` | `Default`, `Focus`, `Filled`, `Error`, `Disabled` | Height `40px`; `1px` border `#E2E8F0` (`#B91C1C` on error); label above + optional helper/error below |
| 3 | **Dropdown / Select** | `Single Select`, `Filter Select`, `Stage Picker` | `Closed`, `Open`, `Selected`, `Error`, `Disabled` | Height `40px`; native accessible select or keyboard-navigable menu |
| 4 | **Search Bar** | `Global Header`, `Inline Toolbar` | `Empty`, `Typing`, `Has Value` (clear `×` icon) | Left magnifier icon; debounced `300ms` filter in React implementation |
| 5 | **Navigation Bar (Topbar)** | `Public / Candidate`, `Internal (Recruiter/HM/Admin)` | `Desktop`, `Mobile (hamburger)` | Height `60px`; sticky top; subtle `1px` bottom border; notification bell + user menu |
| 6 | **Sidebar** | `Recruiter`, `Hiring Manager`, `Admin` | `Expanded (240px)`, `Tablet (drawer/collapsed)`, `Mobile (overlay drawer)` | Active item: `--color-primary-50` bg + `--color-primary-700` text/icon |
| 7 | **Card** | `Base Card`, `KPI Stat Card`, `Interactive Card` | `Default`, `Hover` | Padding `20px` desktop / `16px` mobile; radius `8px`; `1px` border; `shadow-xs` |
| 8 | **Data Table** | `Standard`, `Compact`, `Stacked Mobile Cards` | `Loaded`, `Loading (skeleton)`, `Empty`, `Error` | Sticky subtle header (`#F1F5F9`), `48px` row height, horizontal scroll fallback or card stack `<768px` |
| 9 | **Status Badge** | `Applied`, `Under Review`, `Shortlisted`, `Interview Scheduled`, `Interview Completed`, `Selected`, `Rejected`, `Published`, `Draft`, `Closed` | Static semantic pill | Height `24px`, `padding: 0 10px`, `12px / 500`, `radius: 9999px`, semantic bg + AA text color |
| 10 | **Profile Card** | `Candidate Summary`, `Recruiter Mini` | `Default`, `Compact` | Avatar initials circle, name, role/headline, contact metadata, completion bar |
| 11 | **Job Card** | `Discovery Grid`, `Compact Recommended` | `Default`, `Hover`, `Saved`, `Applied` | Job code (`mono`), title, dept/location/mode tags, salary (if set), deadline, `Save` + `View/Apply` |
| 12 | **Modal Dialog** | `Form Modal` (e.g., Schedule Interview), `Detail Drawer` (Candidate preview) | `Closed`, `Open`, `Submitting` | Max width `560px` (modal) / `480px` (drawer); scrim `rgba(15,23,42,0.45)`; `Esc` closes; focus trap |
| 13 | **Confirmation Dialog** | `Standard`, `Destructive` (Cancel Interview / Reject) | `Open`, `Submitting` | Clear consequence text, optional reason field (mandatory for `Rejected` & `Cancelled`) |
| 14 | **Tabs** | `Underline`, `Segmented` (Board vs. List / Month vs. List) | `Active`, `Inactive`, `Hover`, `Focus` | Active `2px` bottom bar `#1D4ED8`; `role="tablist"` ARIA support |
| 15 | **Pagination** | `Standard Bar` | `First`, `Middle`, `Last`, `Single Page` | Shows `"Showing 1–20 of 48"`, Previous/Next + page buttons; clamped `limit ≤ 100` |
| 16 | **Notification Item / Toast** | `In-App Feed Row`, `Toast (Success/Warning/Error/Info)` | `Unread`, `Read`, `Dismissing` | Unread dot (`#1D4ED8`); toasts auto-dismiss `4s` (`role="status"`/`"alert"`) |
| 17 | **Form Validation Message** | `Inline Field Error`, `Summary Banner`, `Conflict Warning` | `Hidden`, `Visible` | Small alert icon + concise actionable sentence; bound via `aria-describedby` |

## File Upload Dropzone Sub-Component (`PDF`/`DOCX` ≤ 5 MB)
- States: `Idle` (accepted format & size hint) · `Drag Over` (primary dashed border) · `Uploading` (progress bar + filename) · `Uploaded` (check icon + size + replace/remove) · `Error` (unsupported format or `> 5 MB` inline danger message).
