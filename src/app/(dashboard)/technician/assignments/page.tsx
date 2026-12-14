import type { Metadata } from "next";
import { AssignmentList } from "@/components/modules/assignments/assignment-list";

export const metadata: Metadata = {
  title: "Assignments",
  description: "Review and respond to technician assignments.",
};

export default function TechnicianAssignmentsPage() {
  return <AssignmentList />;
}
