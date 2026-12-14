# F14 — Analytics Dashboards

## 1. Goal

Role-aware dashboards: customers/technicians see a few useful counters, managers see
work-order analytics, admins see revenue and technician performance.

## 2. Endpoints

| Method | Endpoint | Role | Data |
|---|---|---|---|
| GET | `/analytics/summary` | any auth | role-specific counters |
| GET | `/analytics/work-orders` | MANAGER/ADMIN | `{ statusCounts, total }` |
| GET | `/analytics/revenue` | ADMIN | `{ totalRevenue, monthlyRevenue, invoiceCount }` |
| GET | `/analytics/technician-performance` | ADMIN | array of technician stats |

`monthlyRevenue` is an object `{ "2026-01": 12345, ... }`.

## 3. Routes/pages

| Route | Role |
|---|---|
| `/customer` | summary cards |
| `/technician` | summary + stats (F11) |
| `/manager` | summary + work-order status chart |
| `/admin` | summary + revenue + work-order + top technicians |

## 4. Files

```
src/types/analytics.type.ts
src/api/analytics.api.ts
src/hooks/analytics.hook.ts
src/components/modules/analytics/stat-card.tsx
src/components/modules/analytics/status-bar-chart.tsx
src/components/modules/analytics/monthly-revenue-chart.tsx
src/components/modules/analytics/technician-performance-table.tsx
src/components/modules/analytics/dashboard-overview.tsx
```

## 5. Dashboard content

**CUSTOMER** (from `/analytics/summary`): total requests, active work orders,
unpaid invoices + quick links.

**TECHNICIAN**: pending assignments, jobs in progress, completed jobs, rating
(reuse F11 stats; summary adds links).

**MANAGER**: request/WO counts + status distribution bars + "needs attention"
(awaiting assignment, awaiting estimate approval).

**ADMIN**: revenue total, invoice count, monthly revenue bars, WO status bars,
technician performance table (top 5 by completed jobs), users/services counters
if included in summary.

## 6. Charts

- Avoid adding a chart library for MVP: build simple horizontal bars with Tailwind.
- Max value normalization; label + count; accessible text fallback.
- If the user later asks, upgrade to `recharts` in a separate change.

## 7. Data flow

- `useSummaryAnalytics()` → `["analytics","summary"]`
- `useWorkOrderAnalytics()` → `["analytics","work-orders"]`
- `useRevenueAnalytics()` → `["analytics","revenue"]`
- `useTechnicianPerformance()` → `["analytics","technician-performance"]`
- `staleTime: 60_000`; invalidate analytics after all mutations that change status
  (they already do from F04–F09).

## 8. Edge cases

- Empty data → zeroed cards + "No data yet" in charts (never NaN).
- Revenue values may be numbers or decimal strings → normalize with `Number(...)`.
- Manager must not call admin-only endpoints; use role checks before mounting hooks.
- ADMIN viewing `/manager` sees manager analytics, not admin-only queries.

## 9. Done criteria

- [ ] Each role sees only its allowed analytics.
- [ ] Charts render correct counts and handle empty data.
- [ ] Dashboard matches backend values (spot-check with the DB/Postman).
- [ ] Build passes.

## 10. Commit message

`feat(f14): role-aware analytics dashboards`
