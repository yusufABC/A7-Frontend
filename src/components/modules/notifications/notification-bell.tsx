"use client";

import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import {
  ArrowRight,
  Bell,
  CheckCheck,
  CircleAlert,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { MarkAllReadDialog } from "@/components/modules/notifications/mark-all-read-dialog";
import { NotificationItem } from "@/components/modules/notifications/notification-item";
import { getNotificationHref } from "@/components/modules/notifications/notification-links";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import {
  useMarkNotificationRead,
  useUnreadNotifications,
} from "@/hooks/notification.hook";
import { getApiErrorMessage } from "@/lib/apiError";
import type { Role } from "@/types";

const BADGE_CAP = 9;

function BellSkeleton() {
  return (
    <output aria-busy="true" className="block divide-y divide-border">
      <span className="sr-only">Loading notifications</span>
      {[0, 1, 2].map((row) => (
        <div key={row} className="flex flex-col gap-2 px-4 py-3.5">
          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-3 w-12" />
          </div>
          <Skeleton className="h-4 w-3/5" />
          <Skeleton className="h-3.5 w-full" />
        </div>
      ))}
    </output>
  );
}

function BellEmptyState() {
  return (
    <div className="flex flex-col items-center px-4 py-8 text-center">
      <span
        aria-hidden="true"
        className="flex size-10 items-center justify-center rounded-full bg-signal-success-surface text-signal-success"
      >
        <CheckCheck className="size-5" />
      </span>
      <p className="mt-3 text-sm font-medium text-foreground">
        You&apos;re all caught up.
      </p>
      <p className="mt-1 max-w-[36ch] text-xs text-muted-foreground">
        New updates will show up here.
      </p>
    </div>
  );
}

export function NotificationBell({ role }: { role: Role }) {
  const [open, setOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const unreadQuery = useUnreadNotifications();
  const markRead = useMarkNotificationRead();

  const items = unreadQuery.data?.items ?? [];
  const unreadTotal = unreadQuery.data?.meta?.total ?? 0;
  const badgeLabel = unreadTotal > BADGE_CAP ? `${BADGE_CAP}+` : unreadTotal;
  const triggerLabel = unreadQuery.isPending
    ? "Notifications, loading unread count"
    : unreadTotal > 0
      ? `Notifications, ${unreadTotal} unread`
      : "Notifications, no unread";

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

  return (
    <>
      <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
        <PopoverPrimitive.Trigger
          type="button"
          aria-label={triggerLabel}
          className="relative flex size-10 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring max-sm:size-11"
        >
          <Bell aria-hidden="true" className="size-5" />
          {unreadTotal > 0 ? (
            <span
              aria-hidden="true"
              className="absolute top-0.5 right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 font-mono text-[10px] leading-none font-semibold text-primary-foreground ring-2 ring-surface"
            >
              {badgeLabel}
            </span>
          ) : null}
        </PopoverPrimitive.Trigger>

        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Positioner
            align="end"
            side="bottom"
            sideOffset={8}
            collisionPadding={8}
            className="isolate z-50"
          >
            <PopoverPrimitive.Popup
              data-slot="notification-bell-popup"
              className="flex max-h-[min(34rem,calc(100dvh-4.5rem))] w-[min(24rem,calc(100vw-1rem))] origin-(--transform-origin) flex-col overflow-hidden rounded-lg border border-border bg-surface text-foreground shadow-md outline-none transition-[opacity,transform] duration-180 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0"
            >
              <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
                <div className="min-w-0">
                  <PopoverPrimitive.Title className="text-sm font-semibold text-foreground">
                    Notifications
                  </PopoverPrimitive.Title>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {unreadQuery.isPending
                      ? "Checking for updates"
                      : unreadTotal > 0
                        ? `${unreadTotal} unread`
                        : "You're all caught up."}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="min-h-9 shrink-0 px-2 text-xs"
                  disabled={unreadQuery.isPending || unreadTotal === 0}
                  onClick={() => {
                    setOpen(false);
                    setConfirmOpen(true);
                  }}
                >
                  Mark all as read
                </Button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto">
                {unreadQuery.isPending ? (
                  <BellSkeleton />
                ) : unreadQuery.isError && !unreadQuery.data ? (
                  <div className="flex flex-col items-start gap-2 px-4 py-5">
                    <p className="flex items-center gap-2 text-sm font-medium text-signal-danger">
                      <CircleAlert
                        aria-hidden="true"
                        className="size-4 shrink-0"
                      />
                      Can&apos;t load notifications
                    </p>
                    <p className="max-w-[48ch] text-sm text-muted-foreground">
                      {getApiErrorMessage(unreadQuery.error)}
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void unreadQuery.refetch()}
                      disabled={unreadQuery.isFetching}
                    >
                      <RefreshCw
                        aria-hidden="true"
                        className={
                          unreadQuery.isFetching ? "animate-spin" : undefined
                        }
                      />
                      {unreadQuery.isFetching ? "Retrying" : "Retry"}
                    </Button>
                  </div>
                ) : items.length === 0 ? (
                  <BellEmptyState />
                ) : (
                  <ul className="divide-y divide-border">
                    {items.map((notification) => (
                      <li key={notification.id}>
                        <NotificationItem
                          notification={notification}
                          href={getNotificationHref(
                            notification.category,
                            role,
                          )}
                          onMarkRead={handleMarkRead}
                          onNavigate={() => setOpen(false)}
                          compact
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="border-t border-border">
                <Link
                  href="/notifications"
                  onClick={() => setOpen(false)}
                  className="flex min-h-11 items-center justify-center gap-1.5 px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                >
                  View all notifications
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            </PopoverPrimitive.Popup>
          </PopoverPrimitive.Positioner>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>

      <MarkAllReadDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        unreadCount={unreadTotal}
      />
    </>
  );
}
