import type { Metadata } from "next";
import { WorkOrderDetail } from "@/components/modules/work-orders/work-order-detail";

export const metadata: Metadata = { title: "Work order details" };

export default async function ManagerWorkOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <WorkOrderDetail id={id} />;
}
