"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Badge, BadgeDot } from "@/components/ui/badge";
import { formatDateTime, formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  NOTIFICATION_CATEGORY_LABELS,
  type Notification,
  type NotificationCategory,
} from "@/types";

type CategoryBadgeVariant = "assigned" | "info" | "warning" | "success";

const CATEGORY_VARIANTS: Record<NotificationCategory, CategoryBadgeVariant> = {
  ASSIGNMENT: "assigned",
  ESTIMATE: "info",
  PAYMENT: "warning",
  COMPLETION: "success",
};

export function NotificationCategoryBadge({
  category,
}: {
  category: NotificationCategory;
}) {
  return (
    <Badge variant={CATEGORY_VARIANTS[category]}>
      <BadgeDot />
      {NOTIFICATION_CATEGORY_LABELS[category]}
    </Badge>
  );
}

export function NotificationItem({
  notification,
  href,
  onMarkRead,
  onNavigate,
  compact = false,
}: {
  notification: Notification;
  href: string | null;
  onMarkRead: (id: string) => void;
  onNavigate?: () => void;
  compact?: boolean;
}) {
  const unread = !notification.isRead;
  const interactive = Boolean(href) || unread;
  const categoryLabel = NOTIFICATION_CATEGORY_LABELS[notification.category];
  const title = notification.title?.trim() || `${categoryLabel} update`;
  const absoluteTime = formatDateTime(notification.createdAt);

  const className = cn(
    "group relative flex w-full items-start gap-3 border-l-2 px-3 py-3 text-left transition-colors duration-150 sm:px-4",
    unread
      ? "border-l-primary bg-primary/5 hover:bg-primary/10"
      : cn("border-l-transparent bg-surface", interactive && "hover:bg-accent"),
    interactive &&
      "cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
  );

  const content = (
    <>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <NotificationCategoryBadge category={notification.category} />
          <time
            dateTime={notification.createdAt}
            title={absoluteTime}
            className="font-mono text-xs tabular-nums text-muted-foreground"
          >
            {formatRelativeTime(notification.createdAt)}
          </time>
          {unread ? <span className="sr-only">Unread</span> : null}
        </div>
        <p
          className={cn(
            "mt-1.5 text-sm text-foreground",
            unread ? "font-semibold" : "font-medium",
          )}
        >
          {title}
        </p>
        <p
          className={cn(
            "mt-0.5 text-sm text-muted-foreground",
            compact ? "line-clamp-2" : "max-w-[72ch] break-words",
          )}
        >
          {notification.message}
        </p>
      </div>
      {href ? (
        <ChevronRight
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5"
        />
      ) : null}
    </>
  );

  const handleMarkRead = () => {
    if (unread) onMarkRead(notification.id);
  };

  if (href) {
    return (
      <Link
        href={href}
        onClick={() => {
          handleMarkRead();
          onNavigate?.();
        }}
        className={className}
      >
        {content}
      </Link>
    );
  }

  if (unread) {
    return (
      <button
        type="button"
        onClick={() => {
          handleMarkRead();
          onNavigate?.();
        }}
        className={className}
      >
        {content}
      </button>
    );
  }

  return <div className={className}>{content}</div>;
}
