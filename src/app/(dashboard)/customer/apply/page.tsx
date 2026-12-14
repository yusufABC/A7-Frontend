import type { Metadata } from "next";
import { RoutePlaceholder } from "@/components/dashboard/route-placeholder";

export const metadata: Metadata = { title: "Apply as technician" };

export default function CustomerApplyPage() {
  return (
    <RoutePlaceholder
      title="Apply as technician"
      feature="F10"
      description="Send an application to join the field team and track its review."
    />
  );
}
