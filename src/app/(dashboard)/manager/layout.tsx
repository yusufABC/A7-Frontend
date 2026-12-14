import type { ReactNode } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

/** Dispatch belongs to MANAGER. ADMIN works from its own `/admin` area. */
export default function ManagerLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGuard roles={["MANAGER"]}>
      <DashboardShell>{children}</DashboardShell>
    </RoleGuard>
  );
}
