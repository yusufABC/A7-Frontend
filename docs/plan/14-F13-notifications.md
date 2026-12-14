# F13 — Notifications

## 1. Goal

Users see their notifications in a bell dropdown and a full page, with read/unread
state and category filters. No websockets — poll with React Query.

## 2. Endpoints

| Method | Endpoint | Role | Query/Body |
|---|---|---|---|
| GET | `/notifications` | any auth | `page, limit, isRead, category, sortBy, sortOrder` |
| PATCH | `/notifications/:id/read` | owner | — |
| PATCH | `/notifications/read-all` | owner | — |

Categories: `ASSIGNMENT, ESTIMATE, PAYMENT, COMPLETION`.

## 3. Routes/pages

| Route | Role |
|---|---|
| `/notifications` | all authenticated |
| Bell dropdown (topbar) | all authenticated |

## 4. Files

```
src/types/notification.type.ts
src/api/notification.api.ts
src/hooks/notification.hook.ts
src/components/modules/notifications/notification-bell.tsx   # replaces F02 placeholder
src/components/modules/notifications/notification-item.tsx
src/components/modules/notifications/notification-list.tsx
src/app/(dashboard)/notifications/page.tsx
```

## 5. Behavior

- Bell query: `{ page: 1, limit: 5, isRead: false }` with `refetchInterval: 60_000`.
- Unread badge = `meta.total` from that query (cap display at `9+`).
- Dropdown: latest 5 unread, "Mark all as read", "View all".
- Full page: tabs All / Unread; category select; pagination.
- Clicking an item marks it read and (where possible) links to the related entity.
  The notification model has no deep-link field → link by category:
  - ASSIGNMENT → `/technician/assignments`
  - ESTIMATE → `/customer/requests` (customer) / `/technician/jobs` (tech)
  - PAYMENT → `/customer/invoices`
  - COMPLETION → `/customer/requests`
- After marking read: invalidate `["notifications"]`; update badge instantly with
  `queryClient.setQueryData` for a snappy feel.

## 6. Data flow

- `useNotifications(params)` → `["notifications","list",params]`
- `useUnreadNotifications()` → `["notifications","unread"]`
- `useMarkNotificationRead`, `useMarkAllRead`.

## 7. UI states

- Empty: "You're all caught up."
- Loading: skeleton rows.
- Relative time ("2m ago") using `Intl.RelativeTimeFormat`.
- Category color chip; unread row background tint.

## 8. Edge cases

- `isRead` query must be sent as `"true"`/`"false"` strings (backend preprocesses).
- Mark-all while list is filtered still marks all (backend behavior) → confirm text.
- Polling failures should not spam toasts; just keep the last data.

## 9. Done criteria

- [ ] Bell shows the correct unread count.
- [ ] Mark one / mark all works and updates the badge.
- [ ] Category filter and pagination work.
- [ ] Polling refreshes within 60 s.
- [ ] Build passes.

## 10. Commit message

`feat(f13): notifications bell and list`
