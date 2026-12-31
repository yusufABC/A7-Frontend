import type { Metadata } from "next";
import { TechnicianDashboard } from "@/components/modules/analytics/dashboard-overview";

export const metadata: Metadata = { title: "Overview" };

export default function TechnicianOverviewPage() {
  return <TechnicianDashboard />;
}
