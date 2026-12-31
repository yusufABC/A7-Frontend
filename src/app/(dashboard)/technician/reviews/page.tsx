import type { Metadata } from "next";
import { FeedbackList } from "@/components/modules/feedback/feedback-list";

export const metadata: Metadata = { title: "Reviews" };

export default function TechnicianReviewsPage() {
  return <FeedbackList />;
}
