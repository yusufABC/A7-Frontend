import { Badge } from "@/components/ui/badge";
import type { TechnicianApplicationStatus } from "@/types";

export function ApplicationStatusBadge({
  status,
}: {
  status: TechnicianApplicationStatus;
}) {
  const variant =
    status === "APPROVED"
      ? "success"
      : status === "REJECTED"
        ? "danger"
        : "warning";

  return (
    <Badge variant={variant}>{status[0] + status.slice(1).toLowerCase()}</Badge>
  );
}
