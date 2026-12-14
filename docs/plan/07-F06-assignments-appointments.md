# F06 — Assignments + Appointments

## 1. Goal

Technician accepts/rejects assignments. Manager/Admin finds an available technician,
assigns them with a time slot, and can reassign, reschedule, or cancel.

## 2. Endpoints

| Method | Endpoint | Role | Body |
|---|---|---|---|
| GET | `/assignments` | TECHNICIAN/MANAGER/ADMIN | pagination/filter |
| GET | `/assignments/:id` | same | — |
| POST | `/assignments/:id/accept` | TECHNICIAN | — |
| POST | `/assignments/:id/reject` | TECHNICIAN | `{ rejectionReason }` |
| PATCH | `/assignments/:id` | MANAGER/ADMIN | `{ technicianId, startTime, endTime? }` (reassign) |
| GET | `/technicians/available` | MANAGER/ADMIN | `?startTime&endTime` (confirm query during build) |
| POST | `/work-orders/:id/assignment` | MANAGER/ADMIN | `{ technicianId, startTime, endTime? }` |
| PATCH | `/appointments/:id` | MANAGER/ADMIN | `{ startTime, endTime? }` |
| DELETE | `/appointments/:id` | MANAGER/ADMIN | — |

Conflict: overlapping appointment → `409`; UI must show a clear "time slot is taken" message.

## 3. Routes/pages

| Route | Role |
|---|---|
| `/technician/assignments` | TECHNICIAN |
| `/technician/assignments/[id]` | TECHNICIAN |
| Manager assign/reassign dialog on `/manager/work-orders/[id]` | MANAGER/ADMIN |
| Reschedule dialog on the same page | MANAGER/ADMIN |

## 4. Files

```
src/types/assignment.type.ts
src/types/appointment.type.ts
src/validation/assignment.validation.ts
src/api/assignment.api.ts
src/api/appointment.api.ts
src/hooks/assignment.hook.ts
src/hooks/appointment.hook.ts
src/components/modules/assignments/assignment-card.tsx
src/components/modules/assignments/assignment-table.tsx
src/components/modules/assignments/accept-reject-buttons.tsx
src/components/modules/assignments/reject-assignment-dialog.tsx
src/components/modules/assignments/assign-technician-dialog.tsx
src/components/modules/assignments/reschedule-appointment-dialog.tsx
+ the 2 tech pages above
```

## 5. Assign flow (manager)

1. Click "Assign Technician" on a WO with `AWAITING_ASSIGNMENT`.
2. Dialog loads `/technicians/available`; show name, title, skills, areas, rating.
3. Pick technician + `startTime` (and optional `endTime`).
4. Submit → success: WO becomes `ASSIGNED`, appointment created, technician notified.
5. On `409`: keep dialog open, show conflict message, suggest another slot.

Reassign uses `PATCH /assignments/:id` (updates the same row, resets to `PENDING`).
Reschedule uses `PATCH /appointments/:id`. Cancel appointment uses `DELETE`.

## 6. Technician view

- Cards grouped by status: Pending, Accepted/Scheduled, Completed.
- Accept → toast + detail updates to `SCHEDULED`.
- Reject → dialog requires `rejectionReason` → assignment `REJECTED`, WO back to
  `AWAITING_ASSIGNMENT`.
- Show appointment start/end, service address, customer name, linked WO link.

## 7. Data flow

- `useAssignments(params)` → `["assignments","list",params]`
- `useAssignment(id)` → `["assignments","detail",id]`
- `useAvailableTechnicians(params)` → `["technicians","available",params]`
- Mutations invalidate: assignments, work-orders, service-requests, analytics summary,
  notifications.

## 8. Validation (Zod)

- technicianId: required
- startTime: required date, must be in the future
- endTime: optional, must be after startTime
- rejectionReason: required 1–500

## 9. Edge cases

- No available technicians → empty state with guidance (check skills/area).
- `409` overlap → inline error, no page reload.
- Accept/reject after already processed → show server message and refresh.
- Timezone: send ISO strings from a `datetime-local` input converted with `new Date(...)`.

## 10. Done criteria

- [ ] Manager assigns a technician and an appointment is created.
- [ ] Double-booking a slot shows a 409 message.
- [ ] Technician accepts → `SCHEDULED`; rejects with reason → `AWAITING_ASSIGNMENT`.
- [ ] Reassign and reschedule both work.
- [ ] Build passes.

## 11. Commit message

`feat(f06): assignment and appointment management`
