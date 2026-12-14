import type { Metadata } from "next";
import { RoutePlaceholder } from "@/components/dashboard/route-placeholder";

export const metadata: Metadata = { title: "Applications" };

export default function AdminApplicationsPage() {
  return (
    <RoutePlaceholder
      title="Applications"
      feature="F10"
      description="Approve or reject technician applications."
    />
  );
}
