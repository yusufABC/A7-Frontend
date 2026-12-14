import type { Metadata } from "next";
import { RoutePlaceholder } from "@/components/dashboard/route-placeholder";

export const metadata: Metadata = { title: "Audit logs" };

export default function AdminAuditLogsPage() {
  return (
    <RoutePlaceholder
      title="Audit logs"
      feature="F15"
      description="Trace who changed what, and when."
    />
  );
}
