import type { Metadata } from "next";
import { ManagerDashboard } from "@/components/modules/analytics/dashboard-overview";

export const metadata: Metadata = { title: "Overview" };

export default function ManagerOverviewPage() {
  return <ManagerDashboard />;
}
