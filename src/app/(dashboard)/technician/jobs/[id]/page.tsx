import type { Metadata } from "next";
import { WorkOrderDetail } from "@/components/modules/work-orders/work-order-detail";

export const metadata: Metadata = { title: "Job details" };

export default async function TechnicianJobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <WorkOrderDetail id={id} />;
}
