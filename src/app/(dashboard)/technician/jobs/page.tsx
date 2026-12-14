import type { Metadata } from "next";
import { TechnicianJobList } from "@/components/modules/work-orders/technician-job-list";

export const metadata: Metadata = {
  title: "My jobs",
  description: "Review assigned visits and update work-order progress.",
};

export default function TechnicianJobsPage() {
  return <TechnicianJobList />;
}
