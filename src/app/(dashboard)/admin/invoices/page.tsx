import type { Metadata } from "next";
import { RoutePlaceholder } from "@/components/dashboard/route-placeholder";

export const metadata: Metadata = { title: "Invoices" };

export default function AdminInvoicesPage() {
  return (
    <RoutePlaceholder
      title="Invoices"
      feature="F08"
      description="Read every invoice and its payment state."
    />
  );
}
