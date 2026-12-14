import type { Metadata } from "next";
import { RoutePlaceholder } from "@/components/dashboard/route-placeholder";

export const metadata: Metadata = { title: "Estimates" };

export default function ManagerEstimatesPage() {
  return (
    <RoutePlaceholder
      title="Estimates"
      feature="F07"
      description="Read the estimates technicians send for approval."
    />
  );
}
