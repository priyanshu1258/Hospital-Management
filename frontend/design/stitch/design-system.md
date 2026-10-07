---
name: Clinical Ops
colors:
  surface: '#f7f9fb'
  surface-dim: '#d8dadc'
  surface-bright: '#f7f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#eceef0'
  surface-container-high: '#e6e8ea'
  surface-container-highest: '#e0e3e5'
  on-surface: '#191c1e'
  on-surface-variant: '#434655'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f3'
  outline: '#737686'
  outline-variant: '#c3c6d7'
  surface-tint: '#0053db'
  primary: '#004ac6'
  on-primary: '#ffffff'
  primary-container: '#2563eb'
  on-primary-container: '#eeefff'
  inverse-primary: '#b4c5ff'
  secondary: '#505f76'
  on-secondary: '#ffffff'
  secondary-container: '#d0e1fb'
  on-secondary-container: '#54647a'
  tertiary: '#4d556b'
  on-tertiary: '#ffffff'
  tertiary-container: '#656d84'
  on-tertiary-container: '#eef0ff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dbe1ff'
  primary-fixed-dim: '#b4c5ff'
  on-primary-fixed: '#00174b'
  on-primary-fixed-variant: '#003ea8'
  secondary-fixed: '#d3e4fe'
  secondary-fixed-dim: '#b7c8e1'
  on-secondary-fixed: '#0b1c30'
  on-secondary-fixed-variant: '#38485d'
  tertiary-fixed: '#dae2fd'
  tertiary-fixed-dim: '#bec6e0'
  on-tertiary-fixed: '#131b2e'
  on-tertiary-fixed-variant: '#3f465c'
  background: '#f7f9fb'
  on-background: '#191c1e'
  surface-variant: '#e0e3e5'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.025em
  display-lg-mobile:
    fontFamily: Inter
    fontSize: 26px
    fontWeight: '700'
    lineHeight: 34px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.015em
  headline-sm:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: -0.005em
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: 0em
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
    letterSpacing: 0em
  label-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
    letterSpacing: 0.005em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.03em
  data-metric:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.02em
  data-tabular:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
    letterSpacing: 0em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-mobile: 0.75rem
  margin: 1.5rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1rem
  space-xl: 1.5rem
---

## Brand & Style
The design system delivers high-density, mission-critical clarity for clinical workflows, triage management, and real-time hospital queues. Bridging the operational velocity of modern engineering issue-trackers with the compliance and diagnostic rigor of hospital information systems, the visual language balances calm authority with instantaneous legibility.

The style is modern clinical: structurally disciplined, flat-forward with restrained micro-depth, and strictly utilitarian. Information takes precedence over decorative styling. Visual noise is minimized to reduce cognitive load under high-stress conditions. Triage status, physiological alerts, and waiting metrics demand immediate pattern recognition through systematic color-coding, high-contrast borders, and strict typographic hierarchy.

## Colors
The palette utilizes semantic signaling to encode priority, triage tiering, and operational states across all displays. 

- **Primary (`#2563EB`)**: Action-driving interactive states, active queue selection, focused borders, and P2 Routine care flows.
- **Secondary (`#64748B`)**: Supporting structural elements, inactive tabs, secondary metadata, and P3 Low Priority classification.
- **Tertiary (`#0F172A`)**: High-contrast text, active icons, and primary UI headings to satisfy WCAG AAA legibility.
- **Neutral (`#F8FAFC`)**: Base clinical workstation background, providing a sterile, glare-reducing canvas.

### Status & Priority Tiers
Status values map directly to clinical urgency:
- **P0 Emergency / Danger (`#DC2626`)**: Critical condition, immediate bed allocation, and vital alerts. Background wash: `#FEF2F2`, border: `#FCA5A5`.
- **P1 Urgent / Warning (`#F59E0B`)**: Fast-track triage, approaching SLA breach, and required clinician review. Background wash: `#FFFBEB`, border: `#FCD34D`.
- **Available / Success (`#16A34A`)**: Cleared bed status, completed intake, and normal ranges. Background wash: `#F0FDF4`, border: `#86EFAC`.
- **Borders & Dividers**: Fixed at Slate-200 (`#E2E8F0`) for all resting structural containment.

## Typography
Type hierarchy is built on a single, highly legible neo-grotesque family (`Inter`), ensuring visual stability across high-density layouts.

- **Tabular Figures**: All tokens representing time, timestamps, bed counts, physiological measurements, wait counters, and queue identifiers (`#A-102`) must strictly enforce `font-feature-settings: "tnum" 1, "cv05" 1`. This prevents horizontal jitter during live telemetry updates.
- **Tracking Philosophy**: Headlines utilize tight negative tracking (`-0.025em` to `-0.015em`) to retain visual compactness and maintain an engineered feel. Labels and badges use positive tracking (`+0.03em`) combined with uppercase formatting for immediate legibility at small sizes.
- **Hierarchy Enforcement**: Maximum 3 font weights per view (Regular 400 for prose/values, Medium 500 for navigation/labels, Semibold/Bold 600–700 for headings, alerts, and vital KPIs).

## Layout & Spacing
The layout relies on a strict 8px base rhythm (with a 4px half-step for micro-alignments, badge insets, and compact table cells). 

- **Grid Architecture**: 
  - **Workstation / Large Desktop (≥1440px)**: 12-column layout, `margin: 1.5rem`, `gutter: 1rem`. Accommodates side-by-side triage streams, patient records, and real-time floor maps.
  - **Tablet / COW (Computer on Wheels) (768px – 1439px)**: 8-column layout, collapsing peripheral panels into slide-over drawers while keeping the queue visible.
  - **Mobile / Handheld Triage (<768px)**: 4-column layout, `margin: 1rem`, `gutter: 0.75rem`. Full-width modular cards replace dense multi-column tables.
- **Touch & Accessibility Boundaries**: While compact information density is maintained, interactive hit boxes (queue filters, triage callouts, stepper buttons) must never fall below 44px × 44px to accommodate gloved interaction and rapid tablet inputs.

## Elevation & Depth
Depth is produced through clean structural containment rather than dramatic illumination. The UI relies primarily on surface layering paired with crisp 1px borders, reinforced by subtle ambient drop shadows.

- **Level 0 (Canvas Base)**: `#F8FAFC` (Slate-50). Clean surface for primary view staging.
- **Level 1 (Card & Module Resting)**: `#FFFFFF` (Pure White). Encased in a `1px solid #E2E8F0` border. Shadow: `0px 1px 2px rgba(15, 23, 42, 0.04), 0px 1px 3px rgba(15, 23, 42, 0.02)`.
- **Level 2 (Hover, Active Rows & Floating Controls)**: `#FFFFFF`. Shadow: `0px 4px 6px -1px rgba(15, 23, 42, 0.06), 0px 2px 4px -2px rgba(15, 23, 42, 0.04)`. Border shifts to `#CBD5E1`.
- **Level 3 (Modals, Overlays, Context Drawers)**: `#FFFFFF`. Shadow: `0px 10px 15px -3px rgba(15, 23, 42, 0.08), 0px 4px 6px -4px rgba(15, 23, 42, 0.03)`. Accompanied by a 20% opacity neutral backdrop overlay (`#0F172A33`).
- **Focus Elevation**: Interactive elements do not change physical z-axis position on focus; instead, they receive a high-visibility accessibility ring: `0 0 0 2px #FFFFFF, 0 0 0 4px #2563EB`.

## Shapes
The design language uses roundedness level `2` across standard interactive components, delivering a clean balance of clinical precision and modern ergonomics.

- **Cards & Data Modules**: Fixed at `12px` (`0.75rem`), balancing structure with a softer perimeter that prevents eye fatigue in multi-card dashboard arrays.
- **Buttons, Form Inputs & Select Menus**: Uniform `8px` (`0.5rem`) corner radius.
- **Pills, Triage Tags & Status Badges**: Fully rounded circular caps (`9999px`) to immediately distinguish categorical meta-tags from actionable buttons and structured inputs.
- **Table Outlines**: Outer containers carry `12px` border radius with clipped interior borders to prevent raw corners.

## Components

### Buttons
- **Primary**: Solid `#2563EB` fill, `#FFFFFF` text, `8px` radius. In hover: `#1D4ED8`. Active: `#1E40AF`.
- **Secondary / Outline**: `#FFFFFF` surface, `1px solid #E2E8F0` border, `#0F172A` text. Hover: `#F1F5F9` background, `#CBD5E1` border.
- **Critical Action (Triage Override, Code Trigger)**: Solid `#DC2626` fill, `#FFFFFF` text. Focus ring: `#DC2626`.
- **Sizing**: Compact (32px height, 12px horizontal pad), Default (40px height, 16px horizontal pad), Touch/Mobile (44px height min).

### Semantic Status Pills & Badges
- **Height**: Fixed 22px height, `9999px` border-radius, font-size `11px`, font-weight `600`, letter-spacing `0.03em`, uppercase.
- **Variants**:
  - *Emergency (P0)*: Background `#FEF2F2`, border `1px solid #FCA5A5`, text `#DC2626`. Includes a pulsing 6px circular indicator dot.
  - *Urgent (P1)*: Background `#FFFBEB`, border `1px solid #FCD34D`, text `#B45309`.
  - *Routine (P2)*: Background `#EFF6FF`, border `1px solid #BFDBFE`, text `#1D4ED8`.
  - *Low Priority (P3)*: Background `#F1F5F9`, border `1px solid #CBD5E1`, text `#475569`.
  - *Completed / Available*: Background `#F0FDF4`, border `1px solid #86EFAC`, text `#15803D`.

### Queue Tables & Data Rows
- Alternate rows default to `#FFFFFF` and `#F8FAFC`.
- Cells are bounded by a bottom `1px solid #E2E8F0`.
- Cells containing wait durations, times, or patient counts enforce tabular numerals with secondary styling (`#64748B`).
- Hover state on interactive patient rows triggers a subtle highlight (`#F1F5F9`) and transforms patient ID into active primary blue.

### KPI Metric Cards
- Background `#FFFFFF`, `12px` corner radius, `1px solid #E2E8F0` outline, inner padding `1.25rem`.
- Structure: Micro-label in uppercase `#64748B` at top; large data-metric value (`28px`, bold, tabular numbers) in center; semantic differential badge (e.g., `+4m vs target`) at bottom.

### Inputs & Form Controls
- **Text Inputs**: `40px` default height, `#FFFFFF` background, `1px solid #E2E8F0` border, `8px` border-radius. In focus: border shifts to `#2563EB` with a `3px` outer halo of `rgba(37, 99, 235, 0.15)`.
- **Checkboxes & Radios**: `18px × 18px`, `4px` radius for checkbox, circular for radio. Border `1.5px solid #94A3B8`. Active state uses solid `#2563EB` with white iconography.