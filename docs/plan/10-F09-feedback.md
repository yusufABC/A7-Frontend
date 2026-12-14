# F09 — Feedback

## 1. Goal

After a paid invoice, the customer rates the technician once per work order. Reviews
appear on the technician's profile and in the technician/admin views.

## 2. Endpoints

| Method | Endpoint | Role | Body |
|---|---|---|---|
| POST | `/work-orders/:id/feedback` | CUSTOMER/TECHNICIAN (owner) | `{ rating: 1-5, comment? }` |
| GET | `/technicians/:id/feedbacks` | public | pagination |
| GET | `/technicians/me/feedbacks` | TECHNICIAN | pagination |

Guards: invoice must be `PAID`; one feedback per work order; customer must own the WO.

## 3. Routes/pages

| Route | Role |
|---|---|
| `/customer/requests/[id]` → feedback card | CUSTOMER |
| `/technician/reviews` | TECHNICIAN |
| `/technicians/[id]` (public reviews) | public |

## 4. Files

```
src/types/feedback.type.ts
src/validation/feedback.validation.ts
src/api/feedback.api.ts
src/hooks/feedback.hook.ts
src/components/modules/feedback/rating-input.tsx
src/components/modules/feedback/feedback-form.tsx
src/components/modules/feedback/feedback-card.tsx
src/components/modules/feedback/feedback-list.tsx
src/app/(dashboard)/technician/reviews/page.tsx
```

## 5. UI rules

- Star input (1–5) with keyboard support.
- Comment textarea, optional, ≤1000, character counter.
- Show feedback card only when WO is `COMPLETED` and invoice `PAID`.
- If feedback already exists → show the submitted rating/comment, no form.
- Submit → toast + invalidate WO detail, technician feedbacks, public profile,
  analytics performance.
- Technician reviews page: average rating + total reviews + paginated list.

## 6. Data flow

- `useTechnicianFeedbacks(technicianId, params)` → `["feedbacks","technician",technicianId,params]`
- `useMyFeedbacks(params)` → `["feedbacks","me",params]`
- `useSubmitFeedback(workOrderId)` → invalidates `["feedback"]`, `["technicians"]`,
  `["work-orders","detail",workOrderId]`.

## 7. Validation (Zod)

- rating: integer 1–5 required
- comment: optional ≤1000

## 8. Edge cases

- Unpaid invoice → form hidden, explanation shown.
- Duplicate feedback → server 400; show message and refetch.
- Non-owner → 403/404.
- Rating display: filled/half stars, numeric average to 1–2 decimals.

## 9. Done criteria

- [ ] Customer submits feedback after payment.
- [ ] Duplicate submit is blocked with the backend message.
- [ ] Review appears on the public technician profile and `/technician/reviews`.
- [ ] Build passes.

## 10. Commit message

`feat(f09): customer feedback and technician reviews`
