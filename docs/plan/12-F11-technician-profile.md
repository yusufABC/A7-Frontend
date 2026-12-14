# F11 — Technician Profile + Stats

## 1. Goal

Technician edits their professional profile and sees performance stats and reviews.
Admin can list and edit technician profiles.

## 2. Endpoints

| Method | Endpoint | Role | Body |
|---|---|---|---|
| GET | `/technicians/me/profile` | TECHNICIAN | — |
| PATCH | `/technicians/me/profile` | TECHNICIAN | `professionalTitle?, yearsOfExperience?, bio?, skills?, serviceAreas?, workingDays?, preferredHours?` |
| GET | `/technicians/me/feedbacks` | TECHNICIAN | pagination |
| GET | `/technicians/me/stats` | TECHNICIAN | — |
| GET | `/technicians` | ADMIN | `page, limit, searchTerm, sortBy, sortOrder` |
| PATCH | `/technicians/:id` | ADMIN | profile fields / soft delete |
| GET | `/technicians/:id` | public | — |
| GET | `/technicians/:id/feedbacks` | public | pagination |

## 3. Routes/pages

| Route | Role |
|---|---|
| `/technician` (stats cards) | TECHNICIAN |
| `/technician/profile` | TECHNICIAN |
| `/technician/reviews` | TECHNICIAN (F09) |
| `/admin/technicians` | ADMIN |

## 4. Files

```
src/api/technician.api.ts        # extend from F03
src/hooks/technician.hook.ts     # extend from F03
src/components/modules/technicians/technician-profile-form.tsx
src/components/modules/technicians/technician-stats-cards.tsx
src/components/modules/technicians/technician-table.tsx
src/components/modules/technicians/admin-technician-sheet.tsx
src/app/(dashboard)/technician/page.tsx
src/app/(dashboard)/technician/profile/page.tsx
src/app/(dashboard)/admin/technicians/page.tsx
```

## 5. Profile form

Same field set as the application form (title, experience, bio, skills, areas,
working days, preferred hours), prefilled from `GET /me/profile`.
Reuse the chip input and working-days components from F10.
On success: toast + invalidate profile, public profile, available technicians.

## 6. Stats cards

From `GET /technicians/me/stats` (exact keys confirmed at build):
- Completed jobs
- Average rating
- Total reviews
- Assignment counts by status (pending/accepted/rejected)

Show 4 cards + a small status breakdown list. Use skeleton loading.

## 7. Admin technicians

- Table: name, email, title, experience, rating, status.
- Search + pagination.
- Edit sheet: update profile fields; soft delete with confirmation
  (explain that past jobs remain).
- Link to public profile.

## 8. Data flow

- `useMyTechnicianProfile()` → `["technicians","me","profile"]`
- `useMyTechnicianStats()` → `["technicians","me","stats"]`
- `useTechnicians(params)` → `["technicians","list",params]`
- Mutations invalidate technicians, analytics performance, available list.

## 9. Validation

Reuse F10's Zod schema for profile updates (all fields optional, at least one required
if the backend enforces it — verify against `UpdateMyProfileSchema` at build time).

## 10. Edge cases

- Non-technician hitting `/technician` → RoleGuard blocks.
- Profile missing (rare) → show "Profile not found, contact admin".
- Admin soft-deletes a technician with active assignments → show backend error.
- Numbers: `averageRating` may be `null` → show "No ratings yet".

## 11. Done criteria

- [ ] Technician edits profile and changes persist after refresh.
- [ ] Stats cards show real values.
- [ ] Admin lists, edits, and soft-deletes a technician.
- [ ] Public profile reflects updates.
- [ ] Build passes.

## 12. Commit message

`feat(f11): technician profile, stats, admin management`
