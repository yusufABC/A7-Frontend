import type { Metadata } from "next";
import { RoutePlaceholder } from "@/components/dashboard/route-placeholder";

export const metadata: Metadata = { title: "Request review" };

export default function ManagerRequestsPage() {
  return (
    <RoutePlaceholder
      title="Request review"
      feature="F04"
      description="Approve or decline incoming service requests."
    />
  );
}
