import type { Metadata } from "next";
import { RoutePlaceholder } from "@/components/dashboard/route-placeholder";

export const metadata: Metadata = { title: "My requests" };

export default function CustomerRequestsPage() {
  return (
    <RoutePlaceholder
      title="My requests"
      feature="F04"
      description="Create a service request and follow it through review, assignment, and completion."
    />
  );
}
