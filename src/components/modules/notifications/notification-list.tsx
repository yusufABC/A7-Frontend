"use client";

import { CheckCheck, ChevronLeft, ChevronRight } from "lucide-react";
import { type KeyboardEvent, useEffect, useState } from "react";
import { MarkAllReadDialog } from "@/components/modules/notifications/mark-all-read-dialog";
import { NotificationItem } from "@/components/modules/notifications/notification-item";
import { getNotificationHref } from "@/components/modules/notifications/notification-links";
import { ErrorPanel } from "@/components/modules/public/error-panel";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { useMe } from "@/hooks/auth";
import {
  useMarkNotificationRead,
  useNotifications,
  useUnreadNotifications,
} from "@/hooks/notification.hook";
import { getApiErrorMessage } from "@/lib/apiError";
import { cn } from "@/lib/utils";
import {
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_CATEGORY_LABELS,
  type NotificationCategory,
} from "@/types";

const PAGE_SIZE = 10;
const ALL_CATEGORIES = "ALL";

type ReadTab = "all" | "unread";

const CATEGORY_ITEMS = [
  { value: ALL_CATEGORIES, label: "All categories" },
  ...NOTIFICATION_CATEGORIES.map((category) => ({
    value: category,
    label: NOTIFICATION_CATEGORY_LABELS[category],
  })),
];

function ListSkeleton() {
  return (
    <output
      aria-busy="true"
      className="block divide-y divide-border rounded-lg border border-border bg-surface"
    >
      <span className="sr-only">Loading notifications</span>
      {[0, 1, 2, 3, 4].map((row) => (
        <div key={row} className="flex flex-col gap-2 px-4 py-3.5">
          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-3 w-14" />
          </div>
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-3.5 w-4/5" />
        </div>
      ))}
    </output>
  );
}

function EmptyState({
  tab,
  category,
  onShowAll,
}: {
  tab: ReadTab;
  category: NotificationCategory | undefined;
  onShowAll: () => void;
}) {
  const filtered = tab === "unread" || category !== undefined;
  const categoryLabel = category
    ? NOTIFICATION_CATEGORY_LABELS[category].toLowerCase()
    : undefined;

  const title = categoryLabel
    ? tab === "unread"
      ? `No unread ${categoryLabel} notifications`
      : `No ${categoryLabel} notifications`
    : "You're all caught up.";

  const hint = categoryLabel
    ? tab === "unread"
      ? "Switch to All or choose another category."
      : "Choose another category or view all notifications."
    : tab === "unread"
      ? "No unread notifications. New updates will show up here."
      : "New assignment, estimate, payment, and completion updates will appear here.";

  return (
    <div className="flex flex-col items-center px-4 py-12 text-center">
      <span
        aria-hidden="true"
        className="flex size-11 items-center justify-center rounded-full bg-signal-success-surface text-signal-success"
      >
        <CheckCheck className="size-5" />
      </span>
      <p className="mt-3 font-medium text-foreground">{title}</p>
      <p className="mt-1 max-w-[52ch] text-sm text-muted-foreground">{hint}</p>
      {filtered ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-4 min-h-11"
          onClick={onShowAll}
        >
          View all notifications
        </Button>
      ) : null}
    </div>
  );
}

export function NotificationList() {
  const [tab, setTab] = useState<ReadTab>("all");
  const [category, setCategory] = useState<NotificationCategory | undefined>();
  const [page, setPage] = useState(1);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const { data: me } = useMe();
  const unreadQuery = useUnreadNotifications();
  const query = useNotifications({
    page,
    limit: PAGE_SIZE,
    isRead: tab === "unread" ? "false" : undefined,
    category,
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const markRead = useMarkNotificationRead();

  const role = me?.role;
  const items = query.data?.items ?? [];
  const meta = query.data?.meta;
  const total = meta?.total ?? 0;
  const totalPages = Math.max(1, meta?.totalPages ?? 1);
  const limit = meta?.limit ?? PAGE_SIZE;
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);
  const unreadTotal = unreadQuery.data?.meta?.total ?? 0;
  const filtersActive = tab === "unread" || category !== undefined;

  useEffect(() => {
    if (!meta) return;
    const lastPage = Math.max(1, meta.totalPages);
    if (page > lastPage) setPage(lastPage);
  }, [meta, page]);

  const changeTab = (nextTab: ReadTab) => {
    setTab(nextTab);
    setPage(1);
  };

  const changeCategory = (nextCategory: NotificationCategory | undefined) => {
    setCategory(nextCategory);
    setPage(1);
  };

  const clearFilters = () => {
    setTab("all");
    setCategory(undefined);
    setPage(1);
  };

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    currentTab: ReadTab,
  ) => {
    let nextTab: ReadTab | undefined;

    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      nextTab = currentTab === "all" ? "unread" : "all";
    } else if (event.key === "Home") {
      nextTab = "all";
    } else if (event.key === "End") {
      nextTab = "unread";
    }

    if (!nextTab) return;
    event.preventDefault();
    changeTab(nextTab);
    document.getElementById(`notifications-tab-${nextTab}`)?.focus();
  };

  const handleMarkRead = (id: string) => {
    markRead.mutate(id, {
      onError: (error) => {
        toast.add({
          type: "error",
          title: "Can't mark notification as read",
          description: getApiErrorMessage(error),
        });
      },
    });
  };

  const tabClassName = (value: ReadTab) =>
    cn(
      "inline-flex h-9 min-w-20 items-center justify-center gap-1.5 rounded-sm px-3 text-sm font-medium transition-colors duration-150 max-sm:h-11",
      tab === value
        ? "bg-surface text-foreground shadow-sm"
        : "text-muted-foreground hover:text-foreground",
    );

  return (
    <section className="flex flex-col gap-5">
      <header className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">
            Notifications
          </h1>
          <p className="mt-2 max-w-[68ch] text-sm text-muted-foreground">
            Follow assignment, estimate, payment, and completion updates for
            your work. Open an item to mark it as read.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="w-full shrink-0 sm:w-auto"
          onClick={() => setConfirmOpen(true)}
          disabled={
            unreadQuery.isPending ||
            (unreadQuery.data !== undefined && unreadTotal === 0)
          }
        >
          <CheckCheck aria-hidden="true" />
          Mark all as read
        </Button>
      </header>

      <div className="rounded-lg border border-border bg-surface p-3 sm:p-4">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-2">
              <span
                id="notification-state-label"
                className="text-sm font-medium text-foreground"
              >
                Show
              </span>
              <div
                role="tablist"
                aria-labelledby="notification-state-label"
                className="inline-flex w-fit rounded-md border border-border bg-surface-muted p-1"
              >
                <button
                  id="notifications-tab-all"
                  type="button"
                  role="tab"
                  aria-selected={tab === "all"}
                  aria-controls="notifications-panel"
                  tabIndex={tab === "all" ? 0 : -1}
                  onClick={() => changeTab("all")}
                  onKeyDown={(event) => handleTabKeyDown(event, "all")}
                  className={tabClassName("all")}
                >
                  All
                </button>
                <button
                  id="notifications-tab-unread"
                  type="button"
                  role="tab"
                  aria-selected={tab === "unread"}
                  aria-controls="notifications-panel"
                  tabIndex={tab === "unread" ? 0 : -1}
                  aria-label={
                    unreadQuery.data !== undefined
                      ? `Unread, ${unreadTotal} unread`
                      : "Unread"
                  }
                  onClick={() => changeTab("unread")}
                  onKeyDown={(event) => handleTabKeyDown(event, "unread")}
                  className={tabClassName("unread")}
                >
                  Unread
                  {unreadQuery.data !== undefined ? (
                    <span
                      aria-hidden="true"
                      className="font-mono text-xs tabular-nums"
                    >
                      {unreadTotal}
                    </span>
                  ) : null}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:w-56">
              <Label htmlFor="notification-category">Category</Label>
              <Select
                items={CATEGORY_ITEMS}
                value={category ?? ALL_CATEGORIES}
                onValueChange={(value) =>
                  changeCategory(
                    !value || value === ALL_CATEGORIES
                      ? undefined
                      : (value as NotificationCategory),
                  )
                }
              >
                <SelectTrigger id="notification-category" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORY_ITEMS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {filtersActive ? (
            <div className="border-t border-border pt-3">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearFilters}
              >
                Clear filters
              </Button>
            </div>
          ) : null}
        </div>
      </div>

      <div
        id="notifications-panel"
        role="tabpanel"
        aria-labelledby={`notifications-tab-${tab}`}
        aria-busy={query.isFetching}
      >
        {query.isError && !query.data ? (
          <ErrorPanel
            title="Can't load notifications."
            message={getApiErrorMessage(query.error)}
            onRetry={() => void query.refetch()}
            isRetrying={query.isFetching}
          />
        ) : query.isPending ? (
          <ListSkeleton />
        ) : (
          <div className="overflow-hidden rounded-lg border border-border bg-surface">
            {items.length === 0 ? (
              <EmptyState
                tab={tab}
                category={category}
                onShowAll={clearFilters}
              />
            ) : (
              <ul className="divide-y divide-border">
                {items.map((notification) => (
                  <li key={notification.id}>
                    <NotificationItem
                      notification={notification}
                      href={
                        role
                          ? getNotificationHref(notification.category, role)
                          : null
                      }
                      onMarkRead={handleMarkRead}
                    />
                  </li>
                ))}
              </ul>
            )}

            {total > 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-3 py-3 sm:px-4">
                <p className="text-xs text-muted-foreground">
                  Showing{" "}
                  <span className="font-mono tabular-nums text-foreground">
                    {from}–{to}
                  </span>{" "}
                  of{" "}
                  <span className="font-mono tabular-nums text-foreground">
                    {total}
                  </span>
                </p>
                {totalPages > 1 ? (
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      aria-label="Previous page"
                      onClick={() => setPage(Math.max(1, page - 1))}
                      disabled={page <= 1 || query.isFetching}
                      className="max-sm:min-h-11"
                    >
                      <ChevronLeft aria-hidden="true" />
                      <span className="max-sm:sr-only">Previous</span>
                    </Button>
                    <span
                      aria-live="polite"
                      className="font-mono text-xs tabular-nums text-muted-foreground"
                    >
                      Page {page} of {totalPages}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      aria-label="Next page"
                      onClick={() => setPage(Math.min(totalPages, page + 1))}
                      disabled={page >= totalPages || query.isFetching}
                      className="max-sm:min-h-11"
                    >
                      Next
                      <ChevronRight aria-hidden="true" />
                    </Button>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        )}
      </div>

      <MarkAllReadDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        unreadCount={unreadTotal}
      />
    </section>
  );
}
