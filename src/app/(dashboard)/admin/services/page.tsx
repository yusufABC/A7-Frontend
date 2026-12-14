import type { Metadata } from "next";
import { RoutePlaceholder } from "@/components/dashboard/route-placeholder";

export const metadata: Metadata = { title: "Services" };

export default function AdminServicesPage() {
  return (
    <RoutePlaceholder
      title="Services"
      feature="F16"
      description="Maintain the service catalog, duration, and base price."
    />
  );
}
