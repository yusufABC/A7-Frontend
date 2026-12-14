# F15 — Audit Logs

## 1. Goal

Admin can inspect who did what: filter by action, entity, user, and date range.

## 2. Endpoints

| Method | Endpoint | Role | Query |
|---|---|---|---|
| GET | `/audit-logs` | ADMIN | `page, limit, entityType, action, userId, from, to, sortBy, sortOrder` |

`action` enum: 29 values (REQUEST_CREATED, REQUEST_APPROVED, TECHNICIAN_ASSIGNED,
ESTIMATE_APPROVED, PAYMENT_PAID, USER_ROLE_UPDATED, etc. — see backend
`AuditLogValidation`). `metadata` is arbitrary JSON.

## 3. Route/page

| Route | Role |
|---|---|
| `/admin/audit-logs` | ADMIN |

## 4. Files

```
src/types/audit-log.type.ts
src/api/audit-log.api.ts
src/hooks/audit-log.hook.ts
src/components/modules/audit/audit-action-badge.tsx
src/components/modules/audit/audit-table.tsx
src/components/modules/audit/audit-filters.tsx
src/components/modules/audit/audit-detail-sheet.tsx
src/app/(dashboard)/admin/audit-logs/page.tsx
```

## 5. UI

- Filters: action select, entityType input, userId input, from/to date inputs.
- Table: when, action badge, entity (type + short id), actor, metadata preview.
- Row click → sheet with full JSON metadata (pretty-printed, copy button).
- Pagination from `meta`.
- Action color groups: request (blue), assignment (violet), estimate (amber),
  work order (green), payment (emerald), user/admin (red), application (cyan).

## 6. Data flow

- `useAuditLogs(params)` → `["audit-logs","list",params]`
- No mutations.
- `from`/`to` must be sent as ISO strings; empty values must be omitted (backend preprocesses).

## 7. Edge cases

- Unknown/new action value → fall back to a neutral badge with the raw string.
- `metadata` null → "No extra details".
- Long IDs truncate with a copy button.
- Date range invalid (`from > to`) → inline client-side error.

## 8. Done criteria

- [ ] Filters combine correctly and pagination works.
- [ ] Detail sheet shows metadata.
- [ ] Non-admin gets AccessDenied.
- [ ] Build passes.

## 9. Commit message

`feat(f15): audit log viewer`
