import type { Metadata } from "next";
import { RoutePlaceholder } from "@/components/dashboard/route-placeholder";

export const metadata: Metadata = { title: "Reviews" };

export default function TechnicianReviewsPage() {
  return (
    <RoutePlaceholder
      title="Reviews"
      feature="F09"
      description="Customer feedback on the jobs you have finished."
    />
  );
}
