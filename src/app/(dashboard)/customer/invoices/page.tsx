import type { Metadata } from "next";
import { CustomerInvoiceList } from "@/components/modules/invoices/customer-invoice-list";

export const metadata: Metadata = { title: "Invoices" };

export default function CustomerInvoicesPage() {
  return <CustomerInvoiceList />;
}
