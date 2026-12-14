import { CalendarClock, MapPin } from "lucide-react";
import Link from "next/link";
import { WorkOrderStatusBadge } from "@/components/modules/work-orders/work-order-status-badge";
import { buttonVariants } from "@/components/ui/button";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { TechnicianJobAssignment } from "@/types";

const assignmentStatusText: Record<TechnicianJobAssignment["status"], string> =
  {
    PENDING: "Awaiting your response",
    ACCEPTED: "Accepted",
    REJECTED: "Rejected",
    CANCELLED: "Cancelled",
  };

export function AssignmentCard({
  assignment,
}: {
  assignment: TechnicianJobAssignment;
}) {
  const request = assignment.workOrder.serviceRequest;

  return (
    <article className="grid gap-4 rounded-lg border border-border bg-surface p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-5">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="min-w-0 text-md font-semibold text-foreground">
            {request.serviceNameSnapshot}
          </h3>
          <WorkOrderStatusBadge status={assignment.workOrder.status} />
        </div>
        <p className="mt-1 font-mono text-xs tabular-nums text-muted-foreground">
          WO #{assignment.workOrder.id.slice(0, 8)} ·{" "}
          {assignmentStatusText[assignment.status]}
        </p>
        <div className="mt-4 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
          <p className="flex items-start gap-2">
            <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>
              {request.serviceCity}, {request.serviceDistrict}
            </span>
          </p>
          <p className="flex items-start gap-2">
            <CalendarClock
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            <span>
              {formatDateTime(
                assignment.appointment?.startTime ?? request.preferredDateTime,
              )}
            </span>
          </p>
        </div>
        <p className="mt-3 text-sm text-foreground">
          Customer: {request.customer.name}
        </p>
      </div>
      <Link
        href={`/technician/assignments/${assignment.id}`}
        className={cn(
          buttonVariants({ variant: "outline" }),
          "w-full sm:w-auto",
        )}
      >
        View assignment
      </Link>
    </article>
  );
}
