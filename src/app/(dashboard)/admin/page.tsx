import type { Metadata } from "next";
import { AdminDashboard } from "@/components/modules/analytics/dashboard-overview";

export const metadata: Metadata = { title: "Overview" };

export default function AdminOverviewPage() {
  return <AdminDashboard />;
}
