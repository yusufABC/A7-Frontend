# F07 — Estimates

## 1. Goal

Technician sends versioned estimates; customer approves, rejects, or requests revision;
manager/admin can read estimates. Version history is visible.

## 2. Endpoints

| Method | Endpoint | Role | Body |
|---|---|---|---|
| POST | `/work-orders/:id/estimates` | TECHNICIAN | `{ validUntil?, items: [{ name, quantity, unitPrice, type: "LABOR"\|"MATERIAL", customerProvided }] }` |
| GET | `/work-orders/:id/estimates` | all | — |
| POST | `/estimates/:id/approve` | CUSTOMER/TECHNICIAN | — |
| POST | `/estimates/:id/revision` | CUSTOMER/TECHNICIAN | `{ note? }` |
| POST | `/estimates/:id/reject` | CUSTOMER/TECHNICIAN | — |

Statuses: `SENT, REVISION_REQUESTED, SUPERSEDED, APPROVED, REJECTED, EXPIRED`.
Version numbers auto-increment per work order.

## 3. Routes/pages

| Route | Role |
|---|---|
| `/technician/jobs/[id]` → estimate section + "Send Estimate" | TECHNICIAN |
| `/customer/requests/[id]` → estimates section | CUSTOMER |
| `/manager/estimates` | MANAGER/ADMIN |
| `/manager/work-orders/[id]` → estimates section | MANAGER/ADMIN |

## 4. Files

```
src/types/estimate.type.ts
src/validation/estimate.validation.ts
src/api/estimate.api.ts
src/hooks/estimate.hook.ts
src/components/modules/estimates/estimate-status-badge.tsx
src/components/modules/estimates/estimate-card.tsx
src/components/modules/estimates/estimate-list.tsx
src/components/modules/estimates/estimate-item-editor.tsx
src/components/modules/estimates/create-estimate-form.tsx
src/components/modules/estimates/customer-decision.tsx
src/components/modules/estimates/revision-request-dialog.tsx
src/app/(dashboard)/manager/estimates/page.tsx
```

## 5. Create estimate form (technician)

- Dynamic item rows: name, type (LABOR/MATERIAL), quantity, amount (BDT),
  `customerProvided` checkbox, remove row.
- Live row amount and grand total. Each row bills the entered `unitPrice`
  (field name kept for the API); quantity is recorded but not multiplied
  (deliberate deviation from the original spec formula).
- Optional `validUntil` date.
- At least 1 item required; quantity > 0; unitPrice ≥ 0 (billed as the row
  amount, not per-unit).
- Show current version number and previous versions (read-only).
- Extra work while `IN_PROGRESS` is allowed → same form, note in UI.

## 6. Customer decision UI

- Show only the latest `SENT` estimate highlighted as "Action required".
- Buttons: **Approve**, **Request Revision** (optional note), **Reject**.
- Approve → WO `ESTIMATE_APPROVED`, prior versions `SUPERSEDED`.
- Reject → warning dialog: "Work will close with no work performed" → WO `CLOSED_NO_WORK`.
- Revision → status stays `AWAITING_ESTIMATE_APPROVAL`, technician notified.
- Older versions collapsed under "History".

## 7. Manager view

- `/manager/estimates`: table of estimates with WO link, version, status, total,
  createdAt; filters by status (confirm supported query params at build time).
- Read-only: no approve/reject buttons.

## 8. Data flow

- `useWorkOrderEstimates(workOrderId)` → `["estimates","work-order",workOrderId]`
- `useEstimates(params)` → `["estimates","list",params]`
- Mutations invalidate estimates, work order detail, service request detail,
  analytics summary, notifications.

## 9. Validation (Zod)

- items: min 1
- name: required
- quantity: positive
- unitPrice: ≥ 0
- type: `LABOR` | `MATERIAL`
- customerProvided: boolean (default false)
- validUntil: optional date
- note: ≤1000

## 10. Edge cases

- Approving a superseded/expired estimate → server error; refresh.
- Customer tries to approve someone else's estimate → 403.
- Total must be displayed from API, never recalculated for billing.

## 11. Done criteria

- [ ] Technician sends v1; sends v2 after a revision request.
- [ ] Customer approves v2 → v1 becomes `SUPERSEDED`, WO `ESTIMATE_APPROVED`.
- [ ] Customer rejects → WO `CLOSED_NO_WORK`, no invoice.
- [ ] Manager can browse estimates read-only.
- [ ] Build passes.

## 12. Commit message

`feat(f07): versioned estimates and customer decisions`
