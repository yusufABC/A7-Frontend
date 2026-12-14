# F03 — Public Site + Catalog

## 1. Goal

A visitor can browse the service catalog and technician profiles, and is guided to
login/register to book.

## 2. Endpoints (public, no token)

| Method | Endpoint | Data |
|---|---|---|
| GET | `/services` | Active, non-deleted list |
| GET | `/services/:id` | Service detail |
| GET | `/technicians/:id` | Public profile + rating aggregate |
| GET | `/technicians/:id/feedbacks` | Public reviews |

Service fields: `name`, `description`, `requiredSkill`, `basePriceAmount`,
`estimatedDurationMinutes`, `isActive`.

## 3. Routes/pages

| Route | Content |
|---|---|
| `/` | Hero, how it works (4 steps), popular services, CTA |
| `/services` | Grid + client-side search/skill filter |
| `/services/[id]` | Detail, price, duration, "Request this service" CTA |
| `/technicians/[id]` | Profile, skills, areas, working days, rating, reviews |

## 4. Files

```
src/types/service.type.ts
src/types/technician.type.ts
src/api/service.api.ts
src/api/technician.api.ts
src/hooks/service.hook.ts
src/hooks/technician.hook.ts
src/components/layout/public/header.tsx
src/components/layout/public/footer.tsx
src/components/modules/public/hero.tsx
src/components/modules/public/service-card.tsx
src/components/modules/public/rating-stars.tsx
src/components/modules/public/review-list.tsx
src/app/(public)/(marketing)/layout.tsx
src/app/(public)/(marketing)/page.tsx
src/app/(public)/(marketing)/services/page.tsx
src/app/(public)/(marketing)/services/[id]/page.tsx
src/app/(public)/(marketing)/technicians/[id]/page.tsx
```

## 5. Data flow

- `useServices()` → `["services","list"]`
- `useService(id)` → `["services","detail",id]`
- `usePublicTechnician(id)` → `["technicians","public",id]`
- `useTechnicianFeedbacks(id)` → `["technicians","feedbacks",id]`
- Public pages are client components using these hooks (same as reference).
- Show skeletons while loading, not a blank screen.

## 6. UX rules

- Service card: name, short description, `requiredSkill` badge, ৳ price, duration,
  "View details".
- Detail page CTA:
  - logged out → `/login?next=/customer/requests/new?serviceId=<id>`
  - logged in as CUSTOMER → direct link
  - other roles → hidden with a small note.
- Home "popular services": first 6 items from `/services`.
- Technician profile: avatar fallback initials, rating stars, review count,
  skills/areas as chips, working days, preferred hours.
- Empty catalog → friendly message, no crash.
- Header shows Login/Register for guests, dashboard link + avatar for logged-in users.

## 7. Validation

No forms in this feature.

## 8. Edge cases

- `/services/:id` 404 → not-found card with "Back to services".
- Technician aggregate fields may be missing for new profiles → default 0 / "No reviews yet".

## 9. Done criteria

- [ ] Home, services list, service detail, technician profile all render real API data.
- [ ] Search/filter works without a page reload.
- [ ] Guest CTA leads to login and preserves the intended destination via `?next=`.
- [ ] Mobile layout is usable.
- [ ] Build passes.

## 10. Commit message

`feat(f03): public site and service catalog`
