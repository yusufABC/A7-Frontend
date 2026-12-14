# FSMS Frontend — Agent Rules

## Communication

- **Always reply in English.** The user writes Banglish; understand it, but answer in English.
- Keep explanations simple and step-by-step — the user is in a learning phase.
- If a requirement or a backend response shape is unclear, ask before guessing.
- Do not paste secrets (seed passwords, tokens) into chat or files.

## Read before any task

1. `docs/plan/00-overview.md`
2. `docs/plan/<feature>.md` for the requested feature
3. The matching backend module when an API shape is unclear:
   `..\A6 project\src\app\module\<module>\`

## Workflow

- Plan first: state the files you will create/modify before coding.
- Implement **one feature (Fxx) at a time**. Never add unrequested features.
- Finish with: changed files, manual test steps, and a commit message.
- Never modify `..\PH-Healthcare-Nextjs` (UI reference) or
  `..\L2B7-Project-PH-Healthcare-Backend` (old reference backend).
- The backend `..\A6 project` is complete. Only the small auth fixes listed in
  `docs/plan/01-F00-foundation.md` are pre-approved; ask before changing anything else.

## UI/UX skills (mandatory for interface work)

For any page, component, layout, color, typography, chart, or interaction work, load and apply:

- `frontend-design` — intentional visual direction, typography, layout, copy.
- `ui-ux-pro-max` — accessibility, touch, feedback, style/palette/UX rules.

**UI originality (important):**

- **Do not copy UI from `PH-Healthcare-Nextjs`.** No copied markup, layouts,
  colors, spacing, sidebars, cards, forms, or page designs.
- Use the reference only for architecture: folder structure, data flow, guards,
  React Query/Form patterns, and API organization.
- Build every visual from the two skills + shadcn primitives + our own tokens in
  `design-system/fsms/MASTER.md`.
- If a design decision is ambiguous, ask the user before building.

Rules:

- Follow accessibility, touch-target, focus, loading, empty, and error guidance.
- If `design-system/fsms/MASTER.md` exists, read it first; check
  `design-system/fsms/pages/<page>.md` for page-specific overrides.
- Avoid generic AI design tropes (cream + terracotta, all-caps eyebrows, gradient
  card kits, identical rounded cards everywhere). Make choices specific to
  field-service operations: clarity, trust, speed, and status visibility.
- UI copy is English, sentence case, active voice. A button's label matches the
  result it produces ("Send estimate" → "Estimate sent").
- Use lucide-react SVG icons only — never emoji as UI icons.

## Stack

- Next.js `16.3.4` (App Router), React `19.2.8`, TypeScript
- Tailwind CSS v4, shadcn `base-nova` style + Base UI (`@base-ui/react`)
- TanStack Query v5, TanStack Form, Zod, ofetch
- Biome, lucide-react, `@react-oauth/google`

Next 16 may differ from older docs. Read `node_modules/next/dist/docs/` for any
unfamiliar API before using it.

## Architecture rules

- Data flow: `types → api → hooks → components/pages`. Never call fetch/ofetch in a component.
- API base URL: `NEXT_PUBLIC_API_BASE_URL` (default `http://localhost:5000/api/v1`).
- Response envelope: `{ success, statusCode, message, data, meta? }`; type it with
  `ApiResponse<T>` and `ApiMeta`.
- `apiClient` uses `credentials: "include"`. Auth is httpOnly cookies; Bearer is a fallback only.
- Query keys: `["module","list",params]`, `["module","detail",id]`.
- Invalidate only the affected keys after a mutation.
- Guards: `(dashboard)/layout.tsx` → AuthGuard; each role layout → RoleGuard.
  MANAGER layout also allows ADMIN. Sidebar menu is chosen from the real `user.role`.
- Forms: TanStack Form + Zod. Server errors → toast; field errors inline.
- Uploads: `FormData`, 5 MB per file, show size/type errors before submit.
- Show status-dependent actions only when the backend status machine allows them.
- No `any`, no hardcoded URLs, no `console.log`, no duplicated domain types.
- Money: `Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT" })`.
  Dates: `Intl.DateTimeFormat`. Use tabular numbers in tables.

## Roles

`CUSTOMER`, `TECHNICIAN`, `MANAGER`, `ADMIN`.
Route homes: `/customer`, `/technician`, `/manager`, `/admin`.

## Backend constraints

- `POST /auth/logout` and dev-safe cookies are added in F00.
- Google login only finds/creates `CUSTOMER` accounts.
- bKash callback redirects to `FRONTEND_URL?status=success|failed` (no invoice id).
- Backend `FRONTEND_URL` must exactly match the frontend origin (port 3000 in dev).

## Definition of Done (every feature)

- [ ] Correct guard/role protection.
- [ ] Loading, empty, error, and unauthorized states handled.
- [ ] Server validation messages shown to the user.
- [ ] No `any`, no hardcoded URLs, no `console.log`.
- [ ] `npm run build` passes.
- [ ] `npx biome check` passes.
- [ ] Manual test with the correct role account passes.
- [ ] Responsive at 375 px and 1440 px; keyboard focus visible.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
