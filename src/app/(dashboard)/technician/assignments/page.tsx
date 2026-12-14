import type { Metadata } from "next";
import { RoutePlaceholder } from "@/components/dashboard/route-placeholder";

export const metadata: Metadata = { title: "Assignments" };

export default function TechnicianAssignmentsPage() {
  return (
    <RoutePlaceholder
      title="Assignments"
      feature="F06"
      description="Accept or decline the jobs your dispatcher sends you."
    />
  );
}
