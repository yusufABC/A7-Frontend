import type { Metadata } from "next";
import { TechnicianProfile } from "@/components/modules/public/technician-profile";

export const metadata: Metadata = {
  title: "Technician profile",
  description:
    "Public technician profile with skills, service areas, rating, and reviews.",
};

export default async function TechnicianProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <TechnicianProfile technicianId={id} />;
}
