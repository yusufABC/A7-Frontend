# FSMS Design System — Dispatch Desk

**Status:** approved by the user (direction A)
**Scope:** light + dark tokens defined; ship light first, enable dark later
**Brand color:** none — the palette below is the brand

---

## 1. Direction

An operations console for field service, not a consumer healthcare site. The interface
should feel like a dispatch board: dense but calm, legible at a glance, numbers aligned,
status unmistakable. Graphite structure, safety-amber action, signal colors reserved for
state. Nothing decorative that does not carry information.

**One memorable element:** the graphite sidebar with an amber active marker, paired with
mono data labels. Everything else stays quiet.

## 2. Principles

1. Status is information, not decoration — every badge has text + color.
2. One primary action per screen; secondary actions are visually subordinate.
3. Numbers, IDs, and timestamps use mono + tabular figures.
4. Density where operators need it (tables, dashboards); breathing room on public pages.
5. Borders before shadows; elevation only for overlays.
6. No copied layouts from the reference. No generic AI tropes (cream + terracotta,
   all-caps eyebrows, gradient card kits, identical rounded cards, emoji icons).

## 3. Color tokens

### Light (ship first)

| Token | Hex | Use |
|---|---|---|
| `--background` | `#F4F6F7` | app background, cool paper |
| `--surface` | `#FFFFFF` | cards, panels, tables |
| `--surface-muted` | `#E9EEF0` | zebra rows, inset areas |
| `--border` | `#D3DBDF` | dividers, input borders |
| `--border-strong` | `#B7C3C9` | emphasis borders |
| `--foreground` | `#14181B` | primary text |
| `--muted-foreground` | `#5A6770` | secondary text |
| `--primary` | `#F2A104` | primary CTA, active marker |
| `--primary-hover` | `#D98E00` | hover |
| `--primary-foreground` | `#1A1400` | text on amber |
| `--secondary` | `#22303A` | secondary buttons, dark chips |
| `--secondary-foreground` | `#F7FAFB` | text on secondary |
| `--accent` | `#EEF2F4` | subtle hover background |
| `--accent-foreground` | `#14181B` | text on accent |
| `--ring` | `#F2A104` | focus ring |

### Dark (define now, enable later)

| Token | Hex |
|---|---|
| `--background` | `#0E1214` |
| `--surface` | `#151B1E` |
| `--surface-muted` | `#1C2428` |
| `--border` | `#2A353A` |
| `--border-strong` | `#3A474D` |
| `--foreground` | `#E8EEF0` |
| `--muted-foreground` | `#9AA8AF` |
| `--primary` | `#FFB020` |
| `--primary-hover` | `#FFC24D` |
| `--primary-foreground` | `#1A1400` |
| `--secondary` | `#22303A` |
| `--secondary-foreground` | `#E8EEF0` |
| `--accent` | `#1C2428` |
| `--ring` | `#FFB020` |

### Signal colors (both themes)

| Meaning | Light bg / text | Dark bg / text |
|---|---|---|
| success | `#E6F7F1` / `#0B6B46` | `#123A2C` / `#5FE0AE` |
| warning | `#FFF3D6` / `#8A5A00` | `#3A2E0E` / `#FFD166` |
| danger | `#FDECEA` / `#A0251B` | `#3B1714` / `#FF8A7E` |
| info | `#E6F0FF` / `#1D4ED8` | `#16243D` / `#8BB8FF` |
| assigned | `#F1EBFF` / `#5B21B6` | `#2A1E44` / `#C4A7FF` |
| arrived | `#E0F4F8` / `#0E6E7E` | `#0F2E35` / `#7ADCEA` |
| neutral | `#EDF1F3` / `#3D4A52` | `#20292D` / `#B7C3C9` |
| done (strong) | `#1F9D6A` / `#FFFFFF` | `#1F9D6A` / `#06140F` |

## 4. Typography

- **UI/body:** IBM Plex Sans, weights 400 / 500 / 600 / 700.
- **Data:** IBM Plex Mono, 400 / 500 / 600. Use for IDs, amounts, dates in tables.
- Load with `next/font/google`; expose `--font-sans`, `--font-mono`.

Scale (desktop dashboards | public pages):

| Role | Size / line-height |
|---|---|
| xs | 12 / 16 |
| sm | 13 / 18 |
| base | 14 / 21 (dashboards) · 16 / 24 (public/mobile) |
| md | 16 / 24 |
| lg | 18 / 26 |
| xl | 22 / 30 |
| 2xl | 28 / 34 |
| 3xl | 36 / 42 |

Rules:

- Headings weight 600; body 400; labels 500.
- No all-caps labels; use sentence case.
- Line length 60–75 characters; never full-width paragraphs on desktop.
- `font-variant-numeric: tabular-nums` on all table numerics and money.
- Do not accent a single word in a headline with color/italic.

## 5. Spacing, radius, elevation

- Spacing scale (4px base): 4, 8, 12, 16, 20, 24, 32, 40, 48, 64.
- Page padding: 16 mobile, 24 tablet, 32 desktop.
- Radius: `sm 4px`, `md 6px`, `lg 8px`, `xl 10px`, `full 999px`.
  Cards and panels use `lg`; inputs/buttons `md`; badges `full`.
- Borders: `1px solid var(--border)`.
- Shadows:
  - `sm`: `0 1px 2px rgba(20,24,27,.06)`
  - `md`: `0 8px 24px rgba(20,24,27,.10)` (overlays only)
  - No shadow on ordinary cards.

## 6. Layout

### Public

- Max width `1120px`, 12-column grid, left-aligned content.
- Header 64px, footer quiet. Hero is text-led with one clear CTA.
- Card grids use one consistent card style; avoid 3 identical gradient cards.

### Dashboard

- Sidebar 248px fixed (240–256), graphite `#14181B` in both themes.
- Topbar 56px, surface background, 1px bottom border.
- Content max width `1440px`, 24px padding.
- Tables: 44px rows, sticky header, right-aligned numerics, tabular figures.
- Detail pages: main column + 320px side column for actions/meta.

ASCII concept:

```
+-----------+--------------------------------------+
|  brand    | topbar: title        bell   avatar    |
|  nav      +--------------------------------------+
|  ▸ active |  page header + primary action        |
|           |  ----------------------------------  |
|           |  content (table / detail / form)     |
+-----------+--------------------------------------+
```

## 7. Components

- **Button:** heights 36/40/44. Primary amber + ink text; secondary graphite;
  outline border; ghost; danger. Focus ring 2px amber, 2px offset. Disabled 50% opacity.
- **Input/Select/Textarea:** 40px, 1px border, 6px radius, label above, helper/error
  below. Error uses danger text + icon, connected with `aria-describedby`.
- **Badge:** soft bg + strong text + 6px dot; sentence case; never color alone.
- **Card:** surface, 1px border, 8px radius, 16/20px padding. No gradient.
- **Table:** header 12px/600 muted, rows 14px, hover `--accent`, selected = amber left
  border 2px. Empty state inside the table area.
- **Sidebar:** graphite surface; inactive text `#C9D3D8`; hover `#222B30`; active
  `#222B30` + 3px amber left marker + white text.
- **Dialog/Sheet:** 8px radius, overlay `rgba(10,14,16,.55)`, animate 180ms ease-out.
- **Toast:** bottom-right desktop, top mobile; 4s; `aria-live="polite"`.
- **Skeleton:** `--surface-muted` pulse; no spinners for content areas.

## 8. Status mapping

| Backend status | UI color |
|---|---|
| `PENDING_REVIEW`, `AWAITING_ASSIGNMENT`, `AWAITING_ESTIMATE_APPROVAL` | warning |
| `APPROVED`, `SCHEDULED`, `ESTIMATE_APPROVED` | info |
| `ASSIGNED` | assigned |
| `ARRIVED` | arrived |
| `IN_PROGRESS` | warning (active) |
| `WORK_COMPLETED`, `ISSUED/UNPAID` | neutral (awaiting payment) |
| `COMPLETED`, `PAID` | success / done |
| `DECLINED`, `CANCELLED`, `CLOSED_NO_WORK`, `FAILED` | danger or neutral |

Always pair the badge with the human-readable label.

## 9. Motion

- Tokens: `fast 120ms`, `base 180ms`, `slow 240ms`, `ease-out`.
- Animate opacity/transform only. No width/height animation.
- One orchestrated entrance per page max; no per-section fade-ups.
- Respect `prefers-reduced-motion: reduce` (disable transitions).
- Loading feedback appears within 100ms; skeletons for >300ms waits.

## 10. Accessibility floor

- Text contrast ≥ 4.5:1; large text ≥ 3:1; non-text UI ≥ 3:1.
- Visible focus on every interactive element; never remove the ring.
- Pointer targets ≥ 44×44 CSS px (web minimum 24×24, aim 44).
- Icon-only buttons have `aria-label`; decorative icons `aria-hidden`.
- Forms: label + hint + error, focus the first invalid field on submit failure.
- No color-only meaning; status includes text.
- Keyboard: dialogs trap focus, Escape closes, focus returns to trigger.
- Tables have proper headers and `aria-sort` when sortable.

## 11. Copy

- Sentence case, active voice, direct verbs.
- CTA names the result: "Assign technician", "Mark arrived", "Send estimate",
  "Pay with bKash", "Retry payment".
- Errors say what happened and how to fix it; no apologies, no vagueness.
- Empty states invite the next action ("No requests yet. Create your first request.").

## 12. Implementation mapping

- Define CSS variables in `src/app/globals.css` under `:root` and `.dark`,
  then map them with Tailwind v4 `@theme inline`:
  `--color-background`, `--color-surface`, `--color-border`, `--color-primary`, etc.
- Components use semantic utilities (`bg-surface`, `text-muted-foreground`,
  `border-border`) — never raw hex values.
- Fonts wired in `src/app/layout.tsx` via `next/font/google`.
- shadcn primitives are restyled to these tokens; do not import the reference UI.
