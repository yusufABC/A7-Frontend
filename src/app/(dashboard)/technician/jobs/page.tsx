import type { Metadata } from "next";
import { RoutePlaceholder } from "@/components/dashboard/route-placeholder";

export const metadata: Metadata = { title: "My jobs" };

export default function TechnicianJobsPage() {
  return (
    <RoutePlaceholder
      title="My jobs"
      feature="F05"
      description="Move each job through arrival, work, and completion."
    />
  );
}
