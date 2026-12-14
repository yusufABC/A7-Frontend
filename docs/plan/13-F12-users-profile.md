# F12 — Users + Profile

## 1. Goal

Every logged-in user manages their own profile (name, phone, address, photo, password).
Admin manages all users (role, suspend/activate, soft delete).

## 2. Endpoints

| Method | Endpoint | Role | Body |
|---|---|---|---|
| GET | `/users/me` | any auth | — |
| PATCH | `/users/me` | any auth | `{ name?, phone? }` |
| PATCH | `/users/me/address` | any auth | `{ addressLine?, city?, district?, postalCode? }` |
| POST | `/users/me/profile-image` | any auth | multipart `profileImage` |
| GET | `/users` | ADMIN | `page, limit, searchTerm, role, status, sortBy, sortOrder` |
| GET | `/users/:id` | ADMIN | — |
| PATCH | `/users/:id/role` | ADMIN | `{ role }` |
| PATCH | `/users/:id/suspend` | ADMIN | — |
| PATCH | `/users/:id/activate` | ADMIN | — |
| DELETE | `/users/:id` | ADMIN | soft delete |

## 3. Routes/pages

| Route | Role |
|---|---|
| `/settings/profile` | all authenticated |
| `/admin/users` | ADMIN |
| `/admin/users/[id]` | ADMIN |

## 4. Files

```
src/types/user.type.ts              # extend
src/validation/user.validation.ts
src/api/user.api.ts
src/hooks/user.hook.ts
src/components/modules/profile/profile-form.tsx
src/components/modules/profile/address-form.tsx
src/components/modules/profile/avatar-uploader.tsx
src/components/modules/users/user-table.tsx
src/components/modules/users/user-filters.tsx
src/components/modules/users/user-detail.tsx
src/components/modules/users/change-role-dialog.tsx
src/components/modules/users/user-actions.tsx
src/app/(dashboard)/settings/profile/page.tsx
src/app/(dashboard)/admin/users/page.tsx
src/app/(dashboard)/admin/users/[id]/page.tsx
```

## 5. Profile page

- Tabs/cards: Personal info, Address, Security, Photo.
- Avatar uploader: preview, 5 MB limit, `FormData` field `profileImage`.
- Name 2–100; phone regex `^\+?[0-9\s-]{6,20}$`.
- Address fields optional individually, but at least one required by the backend.
- After save: invalidate `["auth","me"]` and `["users","me"]` so the sidebar/topbar update.
- Password change endpoint does **not** exist in the backend → hide the security tab
  (or show "Use forgot-password"); do not fake it.

## 6. Admin users

- Table: name, email, role badge, status badge, created date, actions.
- Filters: role select, status select, search (debounced), pagination.
- Detail page: profile/address, role, status, timestamps, audit shortcut.
- Role change dialog with warning: "user must re-login for the new role to apply".
- Suspend / Activate with confirmation.
- Delete = soft delete; confirm dialog explains data is retained.
- Prevent actions on own account (disable UI) to avoid self-suspension.

## 7. Data flow

- `useMe()` → `["users","me"]`
- `useUpdateProfile`, `useUpdateAddress`, `useUploadAvatar`
- `useUsers(params)` → `["users","list",params]`
- `useUser(id)` → `["users","detail",id]`
- Admin mutations invalidate `["users"]`, `["audit-logs"]`.

## 8. Validation (Zod)

- name: 2–100
- phone: `^\+?[0-9\s-]{6,20}$`
- addressLine ≤255, city ≤100, district ≤100, postalCode ≤20
- role: `CUSTOMER | TECHNICIAN | MANAGER | ADMIN`

## 9. Edge cases

- Image too large / wrong type → client-side error before upload.
- Role change on a user with active assignments → backend may reject; show message.
- Deleted/suspended user login is blocked by backend; UI just shows the error.
- Address missing → customer request creation is blocked (F04) with a link here.

## 10. Done criteria

- [ ] Personal info, address, and photo updates persist.
- [ ] Topbar/sidebar reflect the new name/photo.
- [ ] Admin filters, changes role, suspends, activates, soft-deletes users.
- [ ] Self-actions are disabled.
- [ ] Build passes.

## 11. Commit message

`feat(f12): profile management and admin user management`
