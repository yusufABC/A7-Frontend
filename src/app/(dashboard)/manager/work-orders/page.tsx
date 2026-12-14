import type { Metadata } from "next";
import { WorkOrderTable } from "@/components/modules/work-orders/work-order-table";

export const metadata: Metadata = {
  title: "Work orders",
  description: "Monitor work orders, appointments, and technician progress.",
};

export default function ManagerWorkOrdersPage() {
  return (
    <div className="space-y-5">
      <header className="border-b border-border pb-5">
        <h1 className="text-2xl font-semibold text-foreground">Work orders</h1>
        <p className="mt-1 max-w-[68ch] text-sm leading-6 text-muted-foreground">
          Monitor active service work and review its current status.
        </p>
      </header>
      <WorkOrderTable basePath="/manager/work-orders" />
    </div>
  );
}
