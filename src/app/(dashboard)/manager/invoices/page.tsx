import type { Metadata } from "next";
import { RoutePlaceholder } from "@/components/dashboard/route-placeholder";

export const metadata: Metadata = { title: "Invoices" };

export default function ManagerInvoicesPage() {
  return (
    <RoutePlaceholder
      title="Invoices"
      feature="F08"
      description="Follow issued invoices through payment."
    />
  );
}
