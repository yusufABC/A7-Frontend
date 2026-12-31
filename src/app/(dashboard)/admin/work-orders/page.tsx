import type { Metadata } from "next";
import { PageHeader } from "@/components/common/page-header";
import { WorkOrderTable } from "@/components/modules/work-orders/work-order-table";

export const metadata: Metadata = {
  title: "Work orders",
  description: "Monitor work orders, appointments, and technician progress.",
};

export default function AdminWorkOrdersPage() {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Work orders"
        description="Monitor work across service requests and technician assignments."
      />
      <WorkOrderTable basePath="/admin/work-orders" />
    </div>
  );
}
