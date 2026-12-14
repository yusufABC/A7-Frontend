import type { Metadata } from "next";
import { RoutePlaceholder } from "@/components/dashboard/route-placeholder";

export const metadata: Metadata = { title: "Explore services" };

/**
 * Stopgap for the catalog inside the signed-in shell. F03 builds the public
 * page at the same URL and moves it out of this route group.
 */
export default function ServicesPage() {
  return (
    <RoutePlaceholder
      title="Explore services"
      feature="F03"
      description="The published service catalog customers browse before they book."
    />
  );
}
