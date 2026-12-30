import type { Metadata } from "next";
import { CustomerInvoiceDetail } from "@/components/modules/invoices/customer-invoice-detail";

export const metadata: Metadata = { title: "Invoice" };

export default async function CustomerInvoiceDetailPage({
  params,
}: {
  params: Promise<{ workOrderId: string }>;
}) {
  const { workOrderId } = await params;
  return <CustomerInvoiceDetail workOrderId={workOrderId} />;
}
