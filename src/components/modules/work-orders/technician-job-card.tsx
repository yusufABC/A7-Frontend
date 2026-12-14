import { CalendarClock, MapPin } from "lucide-react";
import Link from "next/link";
import { WorkOrderStatusBadge } from "@/components/modules/work-orders/work-order-status-badge";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/format";
import type { TechnicianJobAssignment } from "@/types";

export function TechnicianJobCard({
  assignment,
}: {
  assignment: TechnicianJobAssignment;
}) {
  const request = assignment.workOrder.serviceRequest;

  return (
    <article className="grid gap-4 rounded-lg border border-border bg-surface p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-5">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="min-w-0 text-md font-semibold text-foreground">
            {request.serviceNameSnapshot}
          </h2>
          <WorkOrderStatusBadge status={assignment.workOrder.status} />
        </div>
        <p className="mt-1 font-mono text-xs tabular-nums text-muted-foreground">
          WO #{assignment.workOrder.id.slice(0, 8)}
        </p>
        <div className="mt-4 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
          <p className="flex items-start gap-2">
            <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {request.serviceCity}, {request.serviceDistrict}
          </p>
          <p className="flex items-start gap-2">
            <CalendarClock
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            {formatDateTime(
              assignment.appointment?.startTime ?? request.preferredDateTime,
            )}
          </p>
        </div>
        <p className="mt-3 text-sm text-foreground">
          Customer: {request.customer.name}
        </p>
      </div>
      <Button
        render={<Link href={`/technician/jobs/${assignment.workOrder.id}`} />}
        variant="outline"
        className="w-full sm:w-auto"
      >
        Open job
      </Button>
    </article>
  );
}
