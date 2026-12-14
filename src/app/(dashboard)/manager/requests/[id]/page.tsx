import type { Metadata } from "next";
import { RequestDetail } from "@/components/modules/requests/request-detail";

export const metadata: Metadata = { title: "Request details" };

export default function ManagerRequestDetailPage() {
  return <RequestDetail basePath="/manager/requests" />;
}
