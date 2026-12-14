import type { Metadata } from "next";
import { RoutePlaceholder } from "@/components/dashboard/route-placeholder";

export const metadata: Metadata = { title: "Overview" };

export default function CustomerOverviewPage() {
  return (
    <RoutePlaceholder
      title="Overview"
      feature="F04"
      description="Your open requests, next visit, and unpaid invoices at a glance."
    />
  );
}
