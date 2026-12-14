import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

/**
 * Routes shared by every signed-in role (notifications, profile, catalog).
 * `(dashboard)/layout.tsx` already checks the session; the shell picks the
 * navigation from the real role.
 */
export default function SharedDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <DashboardShell>{children}</DashboardShell>;
}
