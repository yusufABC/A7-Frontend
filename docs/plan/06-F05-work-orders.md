# F05 — Work Orders

## 1. Goal

One shared work-order detail view for all roles, a manager monitor list, and the
technician actions that move the job through its status machine.

## 2. Endpoints

| Method | Endpoint | Role | Body |
|---|---|---|---|
| GET | `/work-orders` | MANAGER/ADMIN | `page, limit, status, searchTerm, sortBy, sortOrder` |
| GET | `/work-orders/:id` | all (ownership) | — |
| POST | `/work-orders/:id/cancel` | MANAGER/ADMIN | `{ reason }` |
| POST | `/work-orders/:id/arrive` | TECHNICIAN | — |
| POST | `/work-orders/:id/start` | TECHNICIAN | — |
| POST | `/work-orders/:id/report` | TECHNICIAN | multipart: `diagnosis`, `workPerformed`, `laborHours`, `notes?`, `items` (JSON), `attachments[]` (max 5) |
| GET | `/work-orders/:id/invoice` | CUSTOMER/MANAGER/ADMIN | — |
| GET | `/work-orders/:id/estimates` | all | — |

## 3. Routes/pages

| Route | Role |
|---|---|
| `/manager/work-orders` | MANAGER/ADMIN |
| `/manager/work-orders/[id]` | MANAGER/ADMIN |
| `/technician/jobs` | TECHNICIAN |
| `/technician/jobs/[id]` | TECHNICIAN |
| `/customer/requests/[id]` | CUSTOMER (embedded section, from F04) |

## 4. Files

```
src/types/work-order.type.ts
src/api/work-order.api.ts
src/hooks/work-order.hook.ts
src/validation/work-order.validation.ts
src/components/modules/work-orders/work-order-status-badge.tsx
src/components/modules/work-orders/work-order-table.tsx
src/components/modules/work-orders/work-order-detail.tsx
src/components/modules/work-orders/work-order-actions.tsx
src/components/modules/work-orders/technician-job-card.tsx
src/components/modules/work-orders/service-report-form.tsx
src/components/modules/work-orders/cancel-work-order-dialog.tsx
+ the 5 pages above
```

## 5. Status machine (UI must match)

`AWAITING_ASSIGNMENT → ASSIGNED → SCHEDULED → ARRIVED → AWAITING_ESTIMATE_APPROVAL → ESTIMATE_APPROVED → IN_PROGRESS → WORK_COMPLETED → COMPLETED`
Final/branch: `CLOSED_NO_WORK`, `CANCELLED`.

Technician buttons:
- `SCHEDULED` → **Mark Arrived**
- `ESTIMATE_APPROVED` (and `IN_PROGRESS` for extras) → **Send Estimate** (F07)
- `ESTIMATE_APPROVED` → **Start Work**
- `IN_PROGRESS` → **Submit Report**

Manager buttons:
- `AWAITING_ASSIGNMENT` → **Assign Technician** (F06)
- `ASSIGNED` → **Reassign** (F06)
- any non-final → **Cancel Work Order** (reason required)

## 6. Detail layout

1. Header: WO id, status badge, created date, linked service request
2. Customer + service + address snapshot
3. Assignment card: technician, assignment status, appointment time
4. Estimates list (F07)
5. Invoice card (F08)
6. Service report (diagnosis, work performed, hours, items, photos)
7. Feedback (F09)
8. Role-specific actions

## 7. Service report form

Fields: `diagnosis` (required), `workPerformed` (required), `laborHours` (positive),
`notes` (optional), items list (`name`, `quantity`, `customerProvided`), attachments
(max 5, 5 MB each). Send `items` as a JSON string in `FormData`.

## 8. Data flow

- `useWorkOrders(params)` → `["work-orders","list",params]`
- `useWorkOrder(id)` → `["work-orders","detail",id]`
- After arrive/start/report: invalidate detail, list, `["service-requests"]`,
  `["analytics","summary"]`; after report also `["invoices"]`.

## 9. Edge cases

- Wrong-status action → backend 400/409; show message + refetch.
- Customer/technician opening someone else's WO → 403/404 page.
- Report attachments optional? Backend allows 0 files; UI allows 0–5 but warns.
- Invoice does not exist until `WORK_COMPLETED`; hide the card before that.

## 10. Done criteria

- [ ] Manager sees WO list with filters + pagination.
- [ ] Detail works for all 4 roles with ownership enforced.
- [ ] Technician arrives, starts, and submits a report with photos.
- [ ] Report submission flips status to `WORK_COMPLETED` and invoice appears.
- [ ] Manager cancels with a reason; status becomes `CANCELLED`.
- [ ] Build passes.

## 11. Commit message

`feat(f05): work order monitor, detail, technician lifecycle`
