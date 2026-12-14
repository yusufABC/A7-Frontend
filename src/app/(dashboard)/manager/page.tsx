import type { Metadata } from "next";
import { RoutePlaceholder } from "@/components/dashboard/route-placeholder";

export const metadata: Metadata = { title: "Overview" };

export default function ManagerOverviewPage() {
  return (
    <RoutePlaceholder
      title="Overview"
      feature="F05"
      description="The request queue, active jobs, and technicians on shift."
    />
  );
}
