# F04 — Service Requests

## 1. Goal

Customer can create, track, and cancel service requests. Manager/Admin can review
requests (approve creates a Work Order, decline requires a reason).

## 2. Endpoints

| Method | Endpoint | Role | Body/Query |
|---|---|---|---|
| POST | `/service-requests` | CUSTOMER | multipart: `serviceId`, `description`, `preferredDateTime`, `attachments[]` (max 3) |
| GET | `/service-requests` | all | `page, limit, searchTerm, status, sortBy, sortOrder` |
| GET | `/service-requests/:id` | all (ownership) | — |
| DELETE | `/service-requests/:id` | CUSTOMER/others | `{ reason? }` (cancel) |
| POST | `/service-requests/:id/approve` | MANAGER/ADMIN | — |
| POST | `/service-requests/:id/decline` | MANAGER/ADMIN | `{ reason }` (required, ≤500) |

Statuses: `PENDING_REVIEW, APPROVED, DECLINED, COMPLETED, CLOSED_NO_WORK, CANCELLED`.

## 3. Routes/pages

| Route | Role |
|---|---|
| `/customer/requests` | CUSTOMER |
| `/customer/requests/new?serviceId=` | CUSTOMER |
| `/customer/requests/[id]` | CUSTOMER |
| `/manager/requests` | MANAGER/ADMIN |
| `/manager/requests/[id]` | MANAGER/ADMIN |

## 4. Files

```
src/types/service-request.type.ts
src/validation/service-request.validation.ts
src/api/service-request.api.ts
src/hooks/service-request.hook.ts
src/components/modules/requests/request-status-badge.tsx
src/components/modules/requests/request-table.tsx
src/components/modules/requests/request-filters.tsx
src/components/modules/requests/request-timeline.tsx
src/components/modules/requests/create-request-form.tsx
src/components/modules/requests/cancel-request-dialog.tsx
src/components/modules/requests/review-request-panel.tsx
+ the 5 pages above
```

## 5. Create form

- Service select (from `/services`; pre-selected via `?serviceId=`).
- Description textarea (required, ≤2000).
- Preferred date-time (optional; input `datetime-local` → ISO string; empty string must be omitted).
- Attachments: up to 3 images, 5 MB each; previews + remove.
- Address snapshot is taken from the user's profile → before submit, check
  `addressLine/city/district` exist; if not, show a card linking to `/settings/profile`.
- On success: toast + redirect to `/customer/requests/[id]`.

## 6. Data flow

- `useServiceRequests(params)` → `["service-requests","list",params]`
- `useServiceRequest(id)` → `["service-requests","detail",id]`
- Mutations invalidate `["service-requests"]`; approve/decline also invalidate
  `["work-orders"]` and `["analytics","summary"]`.

## 7. Query UI

- Tabs or select for status; search input (debounced 300 ms); sort select; page size 10.
- Table columns: service, status, preferred date, created, actions.
- Pagination from `meta`.
- Empty state per tab ("No pending requests").

## 8. Detail page

Sections:
1. Request info + status badge + price snapshot
2. Service address, preferred date, attachments gallery
3. Work order summary (status, appointment, technician name if included)
4. Links: estimates (F07), invoice (F08)
5. Actions by status:
   - CUSTOMER: Cancel only while `PENDING_REVIEW` or WO `AWAITING_ASSIGNMENT`
   - MANAGER/ADMIN: Approve + Decline while `PENDING_REVIEW`

## 9. Validation (Zod)

- description: required 1–2000
- serviceId: required
- preferredDateTime: optional date (omit empty string)
- reason (cancel): optional ≤500
- decline reason: required 1–500

## 10. Edge cases

- 403/404 from ownership check → show AccessDenied / not-found, not a toast only.
- Approve twice → backend conflict; show server message and refresh detail.
- Attachment upload fails → keep form values, show which file failed.

## 11. Done criteria

- [ ] Customer creates a request with and without photos.
- [ ] Missing address blocks submit with a clear link.
- [ ] Customer sees only own requests.
- [ ] Manager approves → request `APPROVED`, work order appears (F05).
- [ ] Manager declines with a reason → `DECLINED`.
- [ ] Cancel is hidden/blocked after assignment.
- [ ] Build passes.

## 12. Commit message

`feat(f04): service request create, list, detail, review`
