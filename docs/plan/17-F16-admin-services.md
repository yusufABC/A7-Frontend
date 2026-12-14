# F16 — Admin Service CRUD

## 1. Goal

Admin creates, edits, activates/deactivates, and soft-deletes catalog services.
Public users only see active, non-deleted services.

## 2. Endpoints

| Method | Endpoint | Role | Body/Query |
|---|---|---|---|
| GET | `/services/all` | ADMIN | `page, limit, searchTerm, isActive, sortBy, sortOrder` |
| POST | `/services` | ADMIN | `{ name, description?, requiredSkill, basePriceAmount, estimatedDurationMinutes, isActive? }` |
| PATCH | `/services/:id` | ADMIN | any subset + `isActive` |
| DELETE | `/services/:id` | ADMIN | soft delete |

## 3. Route/page

| Route | Role |
|---|---|
| `/admin/services` | ADMIN |

## 4. Files

```
src/validation/service.validation.ts
src/components/modules/services/service-form-sheet.tsx
src/components/modules/services/service-table.tsx
src/components/modules/services/service-filters.tsx
src/components/modules/services/delete-service-dialog.tsx
src/app/(dashboard)/admin/services/page.tsx
```

## 5. Form fields

- name: 2–150
- description: optional ≤2000
- requiredSkill: 1–100 (single text field, e.g. "AC Repair")
- basePriceAmount: string/number matching `^\d+(\.\d{1,2})?$` and > 0
- estimatedDurationMinutes: positive integer
- isActive: switch (create default true)

Send `basePriceAmount` as a string to preserve decimal precision.

## 6. List UI

- Filters: search (debounced), active/inactive/all, sort.
- Table: name, skill, price, duration, active badge, deleted badge, actions.
- Actions: Edit, Deactivate/Activate, Delete (soft).
- Delete dialog explains: "Removed from the public catalog; existing requests keep
  their snapshot."
- Soft-deleted rows show a muted style and no edit action (or allow restore only if
  the backend supports it — it does not, so do not implement restore).
- Pagination from `meta`.

## 7. Data flow

- `useAdminServices(params)` → `["services","admin",params]`
- Mutations invalidate `["services"]` (admin + public list).
- Use optimistic UI only for the active toggle; roll back on error.

## 8. Validation (Zod)

Mirror backend `CreateServiceSchema` / `UpdateServiceSchema`. Update requires at least
one field.

## 9. Edge cases

- Delete a service referenced by requests → soft delete, so it succeeds; public list hides it.
- Duplicate names are allowed by the backend; no client-side uniqueness check.
- Price `"0"` is rejected (< 1) → show the exact backend message.

## 10. Done criteria

- [ ] Admin creates a service and it appears on `/services`.
- [ ] Edit price/duration reflects publicly.
- [ ] Deactivate hides it publicly without deleting.
- [ ] Soft delete hides it from both lists.
- [ ] Build passes.

## 11. Commit message

`feat(f16): admin service catalog management`
