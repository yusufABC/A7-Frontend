import type { Metadata } from "next";
import { ManagerInvoicesView } from "@/components/modules/invoices/manager-invoices-view";

export const metadata: Metadata = { title: "Invoices" };

export default function ManagerInvoicesPage() {
  return <ManagerInvoicesView basePath="/manager/work-orders" />;
}
