import type { Metadata } from "next";
import { RoutePlaceholder } from "@/components/dashboard/route-placeholder";

export const metadata: Metadata = { title: "Work orders" };

export default function ManagerWorkOrdersPage() {
  return (
    <RoutePlaceholder
      title="Work orders"
      feature="F05"
      description="Monitor every work order and cancel the ones that cannot proceed."
    />
  );
}
