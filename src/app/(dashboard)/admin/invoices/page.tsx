import type { Metadata } from "next";
import { ManagerInvoicesView } from "@/components/modules/invoices/manager-invoices-view";

export const metadata: Metadata = { title: "Invoices" };

export default function AdminInvoicesPage() {
  return <ManagerInvoicesView basePath="/admin/work-orders" />;
}
