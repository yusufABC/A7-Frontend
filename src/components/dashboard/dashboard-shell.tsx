"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useState } from "react";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { DashboardTopbar } from "@/components/dashboard/dashboard-topbar";
import { Sheet } from "@/components/ui/sheet";
import { useMe } from "@/hooks/auth";
import { getPageTitle } from "@/routes";

/**
 * Frame for every signed-in area. The navigation is chosen from the account's
 * real role, never from a hardcoded layout prop, so shared routes such as
 * `/services` and `/settings/profile` still show the account's own menu.
 */
export function DashboardShell({ children }: { children: ReactNode }) {
  const { data: user } = useMe();
  const pathname = usePathname();
  const [navOpen, setNavOpen] = useState(false);

  if (!user) return null;

  return (
    <div className="min-h-dvh bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[60] focus:rounded-md focus:bg-surface focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-md"
      >
        Skip to content
      </a>

      <div className="lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
        <aside className="hidden border-r border-graphite-hover bg-graphite lg:sticky lg:top-0 lg:block lg:h-dvh">
          <DashboardSidebar role={user.role} />
        </aside>

        <div className="flex min-h-dvh min-w-0 flex-col">
          <DashboardTopbar
            title={getPageTitle(user.role, pathname)}
            user={user}
            navOpen={navOpen}
            onOpenNav={() => setNavOpen(true)}
          />

          <main
            id="main"
            className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-6"
          >
            {children}
          </main>
        </div>
      </div>

      <Sheet
        open={navOpen}
        onOpenChange={setNavOpen}
        side="left"
        title="Navigation"
        description="Dashboard sections for your role"
        className="bg-graphite"
        closeClassName="text-graphite-text hover:bg-graphite-hover hover:text-white"
      >
        <DashboardSidebar
          role={user.role}
          onNavigate={() => setNavOpen(false)}
        />
      </Sheet>
    </div>
  );
}
