import type { Metadata } from "next";
import { RoutePlaceholder } from "@/components/dashboard/route-placeholder";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return (
    <RoutePlaceholder
      title="Notifications"
      feature="F13"
      description="Status changes, assignments, and payment events arrive here in one feed."
    />
  );
}
