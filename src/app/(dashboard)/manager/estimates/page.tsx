import type { Metadata } from "next";
import { ManagerEstimatesView } from "@/components/modules/estimates/manager-estimates-view";

export const metadata: Metadata = { title: "Estimates" };

export default function ManagerEstimatesPage() {
  return <ManagerEstimatesView />;
}
