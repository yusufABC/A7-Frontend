# FSMS Frontend — Master Plan

## 1. Goal

Build a Next.js frontend for the completed FSMS backend in `D:\Level 2\Assignment 6\A6 project`,
reusing the architecture of `D:\Level 2\Assignment 6\PH-Healthcare-Nextjs` (not its healthcare domain).

- Backend API: `http://localhost:5000/api/v1`
- Frontend folder: `D:\Level 2\Assignment 6\fsms-frontend` (reference folder stays untouched)
- Roles: `CUSTOMER`, `TECHNICIAN`, `MANAGER`, `ADMIN`
- UI copy: English

**Design direction:** A — Dispatch Desk (graphite + safety amber, IBM Plex Sans/Mono,
dense operational layout). Light + dark tokens defined; ship light first. No brand color.
Source of truth: `design-system/fsms/MASTER.md`.

## 2. Stack (copied from reference, known-working versions)

- Next.js `16.3.4` (App Router), React `19.2.8`, TypeScript
- Tailwind CSS v4, shadcn `base-nova` style + Base UI (`@base-ui/react`)
- TanStack Query v5, TanStack Form, Zod, ofetch
- Biome for lint/format
- Google OAuth: `@react-oauth/google`
- Icons: lucide-react

> Next 16 has breaking changes. The reference repo's `AGENTS.md` requires reading
> `node_modules/next/dist/docs/` before writing code. Do that in F00 and keep it as a rule.

## 3. API contract

Base URL: `NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1`

Every response:

```json
{ "success": true, "statusCode": 200, "message": "...", "data": {}, "meta": { "page": 1, "limit": 10, "total": 0, "totalPages": 0 } }
```

Errors:

```json
{ "success": false, "statusCode": 400, "name": "...", "message": "...", "error": {} }
```

Auth:

- Backend sets `accessToken` / `refreshToken` as httpOnly cookies, and also returns both in `data`.
- `apiClient` uses `credentials: "include"`.
- `authorization: Bearer <token>` is also accepted by backend middleware, kept as fallback.
- Login response does not include the user; call `GET /auth/me` afterwards.

## 4. Role → page map

| Area | CUSTOMER | TECHNICIAN | MANAGER | ADMIN |
|---|---|---|---|---|
| Public site | ✓ | ✓ | ✓ | ✓ |
| Requests | own create/list/detail/cancel | — | review/approve/decline | review/approve/decline |
| Work orders | own detail | own jobs + lifecycle | monitor/detail/cancel | monitor/detail/cancel |
| Assignments | — | accept/reject | assign/reassign | assign/reassign |
| Appointments | view | view | reschedule/cancel | reschedule/cancel |
| Estimates | approve/revision/reject | create/versions | read | read |
| Invoices/payment | own + bKash | read-only | all read | all read |
| Feedback | submit | own reviews | — | — |
| Technician application | apply/withdraw | — | — | approve/reject |
| Technician profile | public view | edit/stats | available list | list/edit |
| Users | own profile | own profile | own profile | full management |
| Notifications | ✓ | ✓ | ✓ | ✓ |
| Analytics | — | — | work orders + summary | revenue + work orders + performance |
| Audit logs | — | — | — | ✓ |
| Services CRUD | — | — | — | ✓ |

## 5. Feature order

| ID | Feature | Depends on | Plan file |
|---|---|---|---|
| F00 | Foundation + backend auth fix | — | `01-F00-foundation.md` |
| F01 | Auth + Google login | F00 | `02-F01-auth.md` |
| F02 | Role shell, guards, sidebar | F01 | `03-F02-shell.md` |
| F03 | Public site + catalog | F02 | `04-F03-public-catalog.md` |
| F04 | Service requests | F02 | `05-F04-service-requests.md` |
| F05 | Work orders | F04 | `06-F05-work-orders.md` |
| F06 | Assignments + appointments | F05 | `07-F06-assignments-appointments.md` |
| F07 | Estimates | F05 | `08-F07-estimates.md` |
| F08 | Invoices + bKash | F05 | `09-F08-invoices-payments.md` |
| F09 | Feedback | F08 | `10-F09-feedback.md` |
| F10 | Technician applications | F02 | `11-F10-technician-applications.md` |
| F11 | Technician profile + stats | F02 | `12-F11-technician-profile.md` |
| F12 | Users + profile | F02 | `13-F12-users-profile.md` |
| F13 | Notifications | F02 | `14-F13-notifications.md` |
| F14 | Analytics dashboards | F02 | `15-F14-analytics.md` |
| F15 | Audit logs | F02 | `16-F15-audit-logs.md` |
| F16 | Admin service CRUD | F02 | `17-F16-admin-services.md` |
| F17 | Polish, build, deploy | all | `18-F17-polish-deploy.md` |

## 6. Folder structure

```
src/
  api/            # one file per backend module, thin ofetch functions
  hooks/          # React Query hooks, query keys
  types/          # API envelope + domain types (mirror Prisma enums)
  validation/     # Zod schemas mirroring backend rules
  routes/         # sidebar config per role
  lib/            # apiClient, apiError, utils, format
  providers/      # React Query, Google auth, Tooltip
  components/
    ui/           # copied shadcn base-nova primitives
    auth/         # AuthGuard, RoleGuard, AccessDenied, AuthLoading
    dashboard/    # DashboardShell, Sidebar, Topbar, UserMenu
    form/         # feature forms
    modules/      # feature tables, badges, detail panels
  app/
    (public)/(marketing)/...
    (public)/(auth)/...
    (dashboard)/
      layout.tsx            # AuthGuard
      customer/...          # RoleGuard CUSTOMER
      technician/...        # RoleGuard TECHNICIAN
      manager/...           # RoleGuard MANAGER + ADMIN
      admin/...             # RoleGuard ADMIN
```

## 7. Coding conventions

- Data flow: `types → api (ofetch) → hook (React Query) → component/page`.
- Never call `fetch`/`ofetch` directly inside a component.
- Every api function is typed: `apiClient<ApiResponse<T>>(...)`.
- Query keys: `["module", "list", params]`, `["module", "detail", id]`.
- After a mutation, invalidate only the affected keys.
- Forms: TanStack Form + Zod; server errors go to toast, field errors inline.
- No `any`; no hardcoded API URLs; no duplicate domain types.
- Dates: display with `Intl.DateTimeFormat`; money with `Intl.NumberFormat("en-BD")`.
- File uploads: `FormData`; backend max 5 MB/file; show size error before submit.
- Status-dependent actions: show a button only when the backend status machine allows it.
- Use the backend enums verbatim; do not invent UI-only statuses.
- **UI is original.** Never copy markup, layout, colors, or components from
  `PH-Healthcare-Nextjs`. The reference is architecture-only. All visual decisions
  come from `frontend-design` + `ui-ux-pro-max` and `design-system/fsms/MASTER.md`.

## 8. Working method

1. Plans are written first (these files).
2. User says "generate Fxx".
3. Implement only that feature, following the plan.
4. Verify: typecheck + build + manual test with seed accounts.
5. Deliver: changed files, test steps, commit message.

## 9. Definition of Done (every feature)

- [ ] Routes protected by the correct guard/role.
- [ ] Loading, empty, error, and unauthorized states handled.
- [ ] Server validation errors shown to the user.
- [ ] No `console.log`, no `any`, no hardcoded URLs.
- [ ] `npm run build` passes.
- [ ] `npx biome check` passes.
- [ ] Manual test with the correct role account passes.

## 10. Known backend constraints

- `POST /auth/logout` does not exist yet → added in F00.
- Cookie flags `sameSite: "none", secure: false` can be rejected by Chrome → fixed in F00.
- bKash callback redirects to `FRONTEND_URL?status=success|failed` (no invoice id) →
  handled by a client component on the home page in F08.
- Google login only finds/creates `CUSTOMER` accounts; staff must use email/password.
- `FRONTEND_URL` in backend `.env` must exactly match the frontend origin (port 3000).
