# F17 — Polish, Build, Deploy

## 1. Goal

Make the app demo-ready: consistent states, accessibility basics, production build,
deployment, and documentation.

## 2. Shared UI work

- `src/components/common/empty-state.tsx` (icon, title, description, action)
- `src/components/common/error-state.tsx` (message + retry)
- `src/components/common/page-header.tsx`
- `src/components/common/confirm-dialog.tsx`
- `src/app/not-found.tsx`, `src/app/error.tsx`, `src/app/loading.tsx`
- `src/app/(dashboard)/forbidden/page.tsx` (AccessDenied target)
- `src/app/global-error.tsx`

Replace ad-hoc loading/empty blocks in every feature with these components.

## 3. Responsive + accessibility pass

- Sidebar collapses on mobile (shadcn sidebar handles this; verify).
- Tables become cards or horizontal scroll on small screens.
- All icon-only buttons have `aria-label`.
- Form fields have labels + error associations (`aria-invalid`, `aria-describedby`).
- Visible focus rings; keyboard navigation for dialogs, sheets, tabs.
- Color contrast for status badges; do not rely on color alone (add text).
- Page `<title>`/metadata per route.

## 4. Performance

- React Query defaults: `staleTime: 30_000`, `retry: 1`, `refetchOnWindowFocus: false`.
- Debounce search inputs (300 ms).
- Avoid waterfall queries; use `Promise.all` in one hook where sensible.
- Lazy-load heavy sections (estimates/invoice tabs) with dynamic import if needed.
- Use `next/image` for Cloudinary images (add remotePatterns in `next.config.ts`).

## 5. Build + deploy

1. `npm run build` → fix all type/lint errors.
2. Deploy frontend to Vercel.
3. Env vars: `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.
4. Backend `.env`: `FRONTEND_URL=https://<vercel-domain>` and restart.
5. Google Cloud Console: add the production origin to authorized JavaScript origins.
6. Production cookie flags: `secure: true`, `sameSite: "none"` (already env-aware from F00).
7. Verify: login all roles, create request, assign, estimate, pay (sandbox), feedback.
8. Add a `README.md`: setup, env, seed accounts (no secrets), feature list, screenshots.

## 6. Final QA checklist

- [ ] 4 roles × their main pages load without console errors.
- [ ] Every list has loading, empty, and error states.
- [ ] 403/404 handled, no blank screens.
- [ ] File uploads (request, application, report, avatar) work in production.
- [ ] Payment success/failed banner works with the deployed backend.
- [ ] Refresh tokens/expired access token → redirect to login, no infinite loop.
- [ ] Mobile (375 px) and desktop (1440 px) layouts pass.
- [ ] `npm run build` and `npx biome check` pass.
- [ ] Git history has one meaningful commit per feature (F00–F17).

## 7. Demo script (3–5 min)

1. Customer: browse services → register/login → create request with photo.
2. Manager: approve → assign technician with a time slot.
3. Technician: accept → arrive → send estimate.
4. Customer: approve estimate → pay (bKash sandbox).
5. Technician: report + complete (invoice auto-generated).
6. Customer: pay → feedback.
7. Admin: dashboard, user role change, audit log.

## 8. Commit message

`chore(f17): polish, build and deployment`
