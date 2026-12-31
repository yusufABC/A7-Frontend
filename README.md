# FSMS Frontend

Field Service Management System (FSMS) web client — a dispatch desk for service requests, work orders, estimates, invoices, payments, technician applications, and field technicians.

- **Design direction:** Dispatch Desk — graphite chrome, safety-amber action, IBM Plex Sans/Mono, dense operational layouts. Source of truth: [`design-system/fsms/MASTER.md`](design-system/fsms/MASTER.md).
- **Roles:** `CUSTOMER`, `TECHNICIAN`, `MANAGER`, `ADMIN`.
- **Backend:** completed API in `../A6 project` (Express + Prisma + PostgreSQL), default base URL `http://localhost:5000/api/v1`.

## Tech stack

- Next.js 16.3.4 (App Router), React 19, TypeScript
- Tailwind CSS v4, Base UI, shadcn `base-nova` primitives
- TanStack Query v5, TanStack Form, Zod, ofetch
- Biome (lint + format), lucide-react icons
- Google OAuth via `@react-oauth/google`

## Features

| ID | Feature |
|---|---|
| F00 | Foundation, API client, env setup, backend auth fixes |
| F01 | Auth: register, sign in, Google login, email verification, password reset |
| F02 | Role shell, guards, sidebar, topbar, notifications bell |
| F03 | Public site, services catalog, service and technician profiles |
| F04 | Service requests: create, list, detail, cancel, filters |
| F05 | Work orders: review, detail, status lifecycle, cancel, report |
| F06 | Assignments and appointments: assign, accept/reject, reschedule |
| F07 | Estimates: create versions, approve, request revision, reject |
| F08 | Invoices and bKash sandbox payments with callback banner |
| F09 | Customer feedback and technician reviews |
| F10 | Technician applications: apply, withdraw, admin approve/reject |
| F11 | Technician profile and stats |
| F12 | User management (admin) and own profile |
| F13 | Notifications list, filters, unread badge, mark read |
| F14 | Analytics dashboards per role |
| F15 | Admin audit logs with filters and detail sheet |
| F16 | Admin service CRUD (catalog, pricing, availability) |
| F17 | Polish: shared empty/error/page-header/confirm components, route states, a11y pass, build, deploy docs |

## Getting started

### Prerequisites

- Node.js 20+ and npm
- Running backend API (see `../A6 project`) on port `5000`
- PostgreSQL and any backend services configured in the backend `.env`

### Frontend setup

```bash
cd fsms-frontend
npm install
cp .env.example .env.local   # then fill in values
npm run dev
```

Open `http://localhost:3000`.

### Backend setup (summary)

```bash
cd "../A6 project"
npm install
npm run dev
```

The backend must point at the frontend origin in its `.env`:

```env
FRONTEND_URL=http://localhost:3000
```

Keep frontend port `3000` in development so cookies, OAuth, and the bKash callback match.

## Environment variables

Copy `.env.example` to `.env.local` and fill in your own values. Never commit `.env.local`.

| Variable | Scope | Description |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Frontend | Backend API base URL, e.g. `http://localhost:5000/api/v1` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Frontend | Google OAuth client ID for the sign-in button |
| `FRONTEND_URL` | Backend `.env` | Must exactly match the frontend origin (`http://localhost:3000` in dev, the Vercel domain in production) |

Backend service credentials (database, JWT, SMTP, Cloudinary, bKash, Google) stay in the backend `.env` only.

## Seed accounts

The backend seed script creates one account for each role:

| Role | Route home |
|---|---|
| `CUSTOMER` | `/customer` |
| `TECHNICIAN` | `/technician` |
| `MANAGER` | `/manager` |
| `ADMIN` | `/admin` |

Use the credentials from the backend seed source or your team's password manager. Passwords are not stored in this repository.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server on port 3000 |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | `biome check` (lint + format check) |
| `npm run format` | `biome format --write` |
| `npm run typecheck` | `tsc --noEmit` |

## Project structure

```text
src/
  api/          # typed ofetch functions per backend module
  hooks/        # TanStack Query hooks and query keys
  types/        # API envelope + domain types
  validation/   # Zod schemas mirroring backend rules
  routes/       # role-based navigation config
  lib/          # apiClient, error helpers, formatters
  providers/    # React Query, Google auth, tooltip
  components/
    ui/         # shadcn base-nova primitives
    common/     # EmptyState, ErrorState, PageHeader, ConfirmDialog
    auth/       # AuthGuard, RoleGuard, AccessDenied, AuthLoading
    dashboard/  # shell, sidebar, topbar, user menu
    form/       # shared form controls
    modules/    # feature components
  app/
    (public)/   # marketing pages and auth screens
    (dashboard)/# guarded role areas, /forbidden, shared routes
```

## Screenshots

Capture screenshots from the deployed or local build and add them under `docs/screenshots/`:

| File | Screen |
|---|---|
| `home.png` | Public landing page |
| `services.png` | Service catalog |
| `customer-dashboard.png` | Customer overview |
| `request-flow.png` | Request detail with estimate and invoice |
| `manager-dispatch.png` | Manager work orders and assignments |
| `technician-jobs.png` | Technician jobs list |
| `admin-analytics.png` | Admin analytics dashboard |
| `admin-audit.png` | Audit logs |

## Deployment

### 1. Deploy the frontend to Vercel

1. Import the `fsms-frontend` repository/folder into Vercel.
2. Framework preset: Next.js. Build command: `npm run build`.
3. Add environment variables in Project Settings:
   - `NEXT_PUBLIC_API_BASE_URL` = deployed backend API base URL (must end with `/api/v1`)
   - `NEXT_PUBLIC_GOOGLE_CLIENT_ID` = production Google OAuth client ID
4. Deploy and note the production domain.

### 2. Update the backend

1. Set the backend `.env` value:
   ```env
   FRONTEND_URL=https://<your-vercel-domain>
   ```
2. Restart the backend service.
3. Confirm production cookie flags are enabled: `secure: true`, `sameSite: "none"` (env-aware from F00).

### 3. Google Cloud Console

Add the production origin (for example `https://<your-vercel-domain>`) to the OAuth client's **Authorized JavaScript origins** and any required redirect URIs.

### 4. Post-deploy verification

- Sign in with each role and open its main pages without console errors.
- Customer: create a request with a photo attachment.
- Manager: approve the request and assign a technician with a time slot.
- Technician: accept, arrive, send an estimate, submit the report and complete.
- Customer: approve the estimate, pay via bKash sandbox, then leave feedback.
- Admin: dashboard, user role change, audit log, service CRUD.
- Check file uploads (request, application, report, avatar), payments, expired-session redirect to `/login`, and a hard refresh on a nested route.
- Check layouts at 375 px and 1440 px, keyboard focus visibility, and the 404/403 screens.

## Quality checks

```bash
npm run typecheck
npx biome check
npm run build
```

## Documentation

- Feature plans: [`docs/plan/00-overview.md`](docs/plan/00-overview.md)
- Design system: [`design-system/fsms/MASTER.md`](design-system/fsms/MASTER.md)
- Agent/workspace rules: [`AGENTS.md`](AGENTS.md)
