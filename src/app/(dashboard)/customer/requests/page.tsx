import type { Metadata } from "next";
import { CustomerRequestList } from "@/components/modules/requests/customer-request-list";

export const metadata: Metadata = { title: "My requests" };

export default function CustomerRequestsPage() {
  return <CustomerRequestList />;
}
