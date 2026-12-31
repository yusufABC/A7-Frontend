import type { Metadata } from "next";
import { CustomerDashboard } from "@/components/modules/analytics/dashboard-overview";

export const metadata: Metadata = { title: "Overview" };

export default function CustomerOverviewPage() {
  return <CustomerDashboard />;
}
