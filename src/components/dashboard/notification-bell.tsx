import { Bell } from "lucide-react";
import Link from "next/link";

/**
 * Placeholder bell. The count stays at 0 until F13 wires the notification
 * feed; the link already points at the real route so nothing dead-ends.
 */
export function NotificationBell() {
  return (
    <Link
      href="/notifications"
      aria-label="Notifications, 0 unread"
      className="relative flex size-10 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground max-sm:size-11"
    >
      <Bell aria-hidden="true" className="size-5" />
      <span
        aria-hidden="true"
        className="absolute top-1 right-1 flex min-w-4 items-center justify-center rounded-full bg-surface-muted px-1 font-mono text-[10px] leading-4 text-muted-foreground"
      >
        0
      </span>
    </Link>
  );
}
