import type { Metadata } from "next";
import { RoutePlaceholder } from "@/components/dashboard/route-placeholder";

export const metadata: Metadata = { title: "Invoices" };

export default function CustomerInvoicesPage() {
  return (
    <RoutePlaceholder
      title="Invoices"
      feature="F08"
      description="Read your invoices and pay them with bKash."
    />
  );
}
