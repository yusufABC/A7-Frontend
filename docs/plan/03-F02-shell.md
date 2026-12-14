# F02 — Role Shell, Guards, Sidebar

## 1. Goal

Every authenticated page is protected by role, and each of the 4 roles has its own
dashboard shell with a working sidebar and user menu. Pages are placeholders only.

## 2. Files

```
src/lib/role-home.ts
src/components/auth/auth-loading.tsx
src/components/auth/access-denied.tsx
src/components/auth/auth-guard.tsx
src/components/auth/role-guard.tsx
src/components/dashboard/dashboard-shell.tsx
src/components/dashboard/dashboard-sidebar.tsx
src/components/dashboard/dashboard-topbar.tsx
src/components/dashboard/user-menu.tsx
src/components/dashboard/notification-bell.tsx   # placeholder until F13
src/routes/index.ts
src/routes/customer.routes.ts
src/routes/technician.routes.ts
src/routes/manager.routes.ts
src/routes/admin.routes.ts
src/types/sidebar.type.ts
src/app/(dashboard)/layout.tsx
src/app/(dashboard)/customer/layout.tsx
src/app/(dashboard)/technician/layout.tsx
src/app/(dashboard)/manager/layout.tsx
src/app/(dashboard)/admin/layout.tsx
+ one placeholder page.tsx for each sidebar URL
```

## 3. Guards

- `(dashboard)/layout.tsx` → `<AuthGuard>` (logged in only).
- `customer/layout.tsx` → `<RoleGuard roles={["CUSTOMER"]}>` + `<DashboardShell>`.
- `technician/layout.tsx` → `["TECHNICIAN"]`.
- `manager/layout.tsx` → `["MANAGER"]`.
- `admin/layout.tsx` → `["ADMIN"]`.
- Use the AuthGuard/RoleGuard logic pattern from the reference:
  `useGetMe()` → pending spinner → error/!user redirect `/login` → role mismatch
  `<AccessDenied />` (renders a page-not-found screen for that account).
- Logout lives in `UserMenu` (F01 hook) → `/login`.

**Design:** build the shell from `design-system/fsms/MASTER.md`. The sidebar, topbar,
spacing, icons, and active states must be designed fresh — do not copy the reference
layout or styling.

`DashboardShell` must render the sidebar based on the **actual** `user.role` from
`useGetMe()` (not a hardcoded prop), so shared routes such as `/services` and
`/settings/profile` still show the account's own menu.

## 4. Sidebar routes

Each entry: `{ title, items: [{ title, url, icon? }] }`. Use lucide icons.

**CUSTOMER**
- Overview `/customer`
- Explore `/services`
- My Requests `/customer/requests`
- Invoices `/customer/invoices`
- Apply as Technician `/customer/apply`
- Notifications `/notifications`
- Profile `/settings/profile`

**TECHNICIAN**
- Overview `/technician`
- Assignments `/technician/assignments`
- My Jobs `/technician/jobs`
- Reviews `/technician/reviews`
- Notifications `/notifications`
- Profile `/settings/profile`

**MANAGER**
- Overview `/manager`
- Request Review `/manager/requests`
- Work Orders `/manager/work-orders`
- Invoices `/manager/invoices`
- Estimates `/manager/estimates`
- Notifications `/notifications`
- Profile `/settings/profile`

**ADMIN**
- Overview `/admin`
- Users `/admin/users`
- Services `/admin/services`
- Applications `/admin/applications`
- Technicians `/admin/technicians`
- Work Orders `/admin/work-orders`
- Invoices `/admin/invoices`
- Audit Logs `/admin/audit-logs`
- Notifications `/notifications`
- Profile `/settings/profile`

Active state: exact match or `pathname.startsWith(url)` for non-root URLs.

## 5. Topbar

- Sidebar trigger
- Page title (derived from the matched route)
- Notification bell (static badge 0 until F13)
- User menu: name, email, role badge, Profile, Logout

## 6. Shared placeholder page

Simple card: title + "Coming in Fxx" text, so navigation never 404s. Each feature
replaces its own placeholder.

## 7. Done criteria

- [ ] Logged-out visit to any dashboard URL redirects to `/login`.
- [ ] CUSTOMER cannot open `/manager` or `/admin`; the page-not-found screen shows.
- [ ] ADMIN cannot open `/manager`; `/manager` is MANAGER-only.
- [ ] Sidebar highlights the active item.
- [ ] Logout from the user menu works.
- [ ] Build passes.

## 8. Commit message

`feat(f02): role guards and dashboard shell`
