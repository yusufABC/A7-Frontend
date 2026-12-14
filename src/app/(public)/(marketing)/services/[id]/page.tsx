import type { Metadata } from "next";
import { ServiceDetail } from "@/components/modules/public/service-detail";

export const metadata: Metadata = {
  title: "Service details",
  description:
    "Base price, required skill, and typical duration for this field service.",
};

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <ServiceDetail serviceId={id} />;
}
