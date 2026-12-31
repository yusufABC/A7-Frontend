import type { ReactNode } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

/**
 * Dispatch belongs to MANAGER. ADMIN may open `/manager` to read manager
 * analytics, but only manager-allowed endpoints are called on those pages.
 */
export default function ManagerLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGuard roles={["MANAGER", "ADMIN"]}>
      <DashboardShell>{children}</DashboardShell>
    </RoleGuard>
  );
}
