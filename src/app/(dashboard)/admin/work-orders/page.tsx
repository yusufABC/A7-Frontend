import type { Metadata } from "next";
import { RoutePlaceholder } from "@/components/dashboard/route-placeholder";

export const metadata: Metadata = { title: "Work orders" };

export default function AdminWorkOrdersPage() {
  return (
    <RoutePlaceholder
      title="Work orders"
      feature="F05"
      description="Monitor work across all technicians and managers."
    />
  );
}
