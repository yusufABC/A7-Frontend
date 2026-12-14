import type { Metadata } from "next";
import { ReviewRequestList } from "@/components/modules/requests/review-request-list";

export const metadata: Metadata = { title: "Request review" };

export default function ManagerRequestsPage() {
  return <ReviewRequestList basePath="/manager/requests" />;
}
