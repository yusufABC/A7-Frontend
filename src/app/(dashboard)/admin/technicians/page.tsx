import type { Metadata } from "next";
import { RoutePlaceholder } from "@/components/dashboard/route-placeholder";

export const metadata: Metadata = { title: "Technicians" };

export default function AdminTechniciansPage() {
  return (
    <RoutePlaceholder
      title="Technicians"
      feature="F11"
      description="Review technician profiles, skills, and availability."
    />
  );
}
