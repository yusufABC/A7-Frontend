"use client";

import { Menu } from "lucide-react";
import { UserMenu } from "@/components/dashboard/user-menu";
import { NotificationBell } from "@/components/modules/notifications/notification-bell";
import { Button } from "@/components/ui/button";
import type { MeUser } from "@/types";

/**
 * 56 px operational header: navigation trigger on compact screens, the current
 * area title, then notifications and the account menu.
 */
export function DashboardTopbar({
  title,
  user,
  navOpen,
  onOpenNav,
}: {
  title: string;
  user: MeUser;
  navOpen: boolean;
  onOpenNav: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface">
      <div className="flex h-14 items-center gap-1.5 px-2 sm:px-4">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Open navigation"
          aria-haspopup="dialog"
          aria-expanded={navOpen}
          onClick={onOpenNav}
          className="lg:hidden"
        >
          <Menu aria-hidden="true" className="size-5" />
        </Button>

        <p className="min-w-0 flex-1 truncate px-1 text-sm font-semibold text-foreground sm:text-md">
          {title}
        </p>

        <NotificationBell role={user.role} />

        <span aria-hidden="true" className="mx-0.5 h-6 w-px bg-border" />

        <UserMenu user={user} />
      </div>
    </header>
  );
}
