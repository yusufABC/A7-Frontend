# F08 — Invoices + bKash Payment

## 1. Goal

Customer sees the auto-generated invoice, pays through bKash, and can retry failed
payments. Manager/Admin see all invoices. Technician sees their job invoice read-only.

## 2. Endpoints

| Method | Endpoint | Role | Notes |
|---|---|---|---|
| GET | `/invoices` | MANAGER/ADMIN | `page, limit, status?, searchTerm?, sortBy, sortOrder` |
| GET | `/invoices/:workOrderId` | all (ownership) | Invoice + items |
| GET | `/invoices/:id/payments` | all (ownership) | Attempt history |
| POST | `/invoices/:id/checkout` | CUSTOMER/TECHNICIAN | Returns `{ paymentId, paymentUrl }` |
| GET/POST | `/api/v1/payments/bkash/callback` | public | bKash calls it; then redirects to `FRONTEND_URL?status=success\|failed` |

Invoice: `status` (`UNPAID`/`PAID`), `totalAmount`, `issuedAt`, `paidAt`, items
(`name, quantity, unitPrice, lineTotal, customerProvided`).
Payment: `status` (`UNPAID/PAID/FAILED/CANCELLED`), `amount`, `currency` (BDT),
`bkashTrxId`, `createdAt`.

## 3. Routes/pages

| Route | Role |
|---|---|
| `/customer/invoices` | CUSTOMER |
| `/customer/invoices/[workOrderId]` | CUSTOMER |
| `/manager/invoices` | MANAGER/ADMIN |
| `/manager/work-orders/[id]` → invoice card | MANAGER/ADMIN |
| `/technician/jobs/[id]` → invoice card (read-only) | TECHNICIAN |

## 4. Payment result handling (important)

The backend redirects to `${FRONTEND_URL}?status=success|failed` — **no invoice id**.
So:

- Add a client component `PaymentResultBanner` on the home page (`/`).
- If `status=success`: success toast + "View my invoices" link.
- If `status=failed`: error toast + "Retry payment" link to `/customer/invoices`.
- Remove the query param with `router.replace("/")` after showing the message.
- Do **not** change the backend redirect (out of approved scope).

## 5. Files

```
src/types/invoice.type.ts
src/types/payment.type.ts
src/api/invoice.api.ts
src/api/payment.api.ts
src/hooks/invoice.hook.ts
src/hooks/payment.hook.ts
src/components/modules/invoices/invoice-status-badge.tsx
src/components/modules/invoices/invoice-card.tsx
src/components/modules/invoices/invoice-items-table.tsx
src/components/modules/invoices/payment-attempts-table.tsx
src/components/modules/invoices/pay-with-bkash-button.tsx
src/components/modules/invoices/payment-result-banner.tsx
src/app/(dashboard)/customer/invoices/page.tsx
src/app/(dashboard)/customer/invoices/[workOrderId]/page.tsx
src/app/(dashboard)/manager/invoices/page.tsx
```

## 6. Pay flow

1. Customer opens an `UNPAID` invoice.
2. Click **Pay with bKash** → `POST /invoices/:id/checkout`.
3. Read `paymentUrl`; `window.location.href = paymentUrl` (full page redirect).
4. bKash → backend callback → redirect to `/` with `?status=...`.
5. Banner shows result; query invalidation refreshes invoice/payment status.
6. If already `PAID`: show paid date + transaction id, hide pay button.
7. Retry: show previous attempts; allow a new checkout while `UNPAID`.

Use `useMutation` with a loading state and disable the button while pending.
Guard against double-click (one checkout at a time).

## 7. Data flow

- `useInvoices(params)` → `["invoices","list",params]`
- `useInvoice(workOrderId)` → `["invoices","detail",workOrderId]`
- `useInvoicePayments(invoiceId)` → `["invoices","payments",invoiceId]`
- After checkout: no immediate invalidation needed (redirect), but banner success
  invalidates `["invoices"]`, `["payments"]`, `["analytics"]`, `["work-orders"]`.

## 8. Amount display

- `totalAmount` may arrive as a decimal string (`"1250.00"`). Parse with `Number(...)`
  only for display; never recalculate the payable amount.
- Format: `৳ 1,250.00` via `Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT" })`.

## 9. Edge cases

- Invoice not found before `WORK_COMPLETED` → show "Invoice not issued yet".
- Checkout failure (bKash config/network) → toast + keep retry available.
- Payment attempt list may include `UNPAID` records → label as "Initiated".
- User opens another customer's invoice → 403/404 page.

## 10. Done criteria

- [ ] Customer sees invoice items and total.
- [ ] Pay button opens bKash checkout.
- [ ] Success/failed return shows the banner on `/` and refreshes status.
- [ ] Paid invoice shows transaction id and hides the pay button.
- [ ] Manager sees all invoices with filters/pagination.
- [ ] Technician sees read-only invoice.
- [ ] Build passes.

## 11. Commit message

`feat(f08): invoices and bkash payment flow`
