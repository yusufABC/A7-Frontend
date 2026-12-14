import type { Metadata } from "next";
import { ReviewRequestList } from "@/components/modules/requests/review-request-list";

export const metadata: Metadata = { title: "Request review" };

export default function AdminRequestsPage() {
  return <ReviewRequestList basePath="/admin/requests" />;
}
