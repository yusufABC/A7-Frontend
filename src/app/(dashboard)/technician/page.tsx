import type { Metadata } from "next";
import { RoutePlaceholder } from "@/components/dashboard/route-placeholder";

export const metadata: Metadata = { title: "Overview" };

export default function TechnicianOverviewPage() {
  return (
    <RoutePlaceholder
      title="Overview"
      feature="F06"
      description="Your assignments, today's route, and the jobs waiting for action."
    />
  );
}
