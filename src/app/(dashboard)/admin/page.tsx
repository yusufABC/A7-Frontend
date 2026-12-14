import type { Metadata } from "next";
import { RoutePlaceholder } from "@/components/dashboard/route-placeholder";

export const metadata: Metadata = { title: "Overview" };

export default function AdminOverviewPage() {
  return (
    <RoutePlaceholder
      title="Overview"
      feature="F14"
      description="Revenue, work order throughput, and technician performance."
    />
  );
}
