"use client";

import { cn } from "cn";
import { Check } from "lucide-react";
import { WORK_ORDER_STATUS_LABELS } from "@/components/modules/requests/request-status-badge";
import { formatDateTime } from "@/lib/format";
import type { ServiceRequestDetail } from "@/types";

type StageState = "done" | "current" | "upcoming";

interface Stage {
  key: string;
  label: string;
  detail: string;
  state: StageState;
}

const TERMINAL_WORK_ORDER = new Set([
  "COMPLETED",
  "CLOSED_NO_WORK",
  "CANCELLED",
]);

/**
 * Progress read from the request and work-order statuses the API returns. No
 * timestamps are invented: only the submission time is known, so every other
 * stage describes state, not a date.
 */
function buildStages(request: ServiceRequestDetail): Stage[] {
  const workOrder = request.workOrder;
  const stages: Stage[] = [
    {
      key: "submitted",
      label: "Request submitted",
      detail: `Sent ${formatDateTime(request.createdAt)}`,
      state: "done",
    },
  ];

  if (request.status === "PENDING_REVIEW") {
    stages.push({
      key: "review",
      label: "Review",
      detail: "Waiting for a manager to review the request.",
      state: "current",
    });
  } else if (request.status === "DECLINED") {
    stages.push(
      {
        key: "review",
        label: "Reviewed",
        detail: "The service team reviewed the request.",
        state: "done",
      },
      {
        key: "declined",
        label: "Declined",
        detail: "No work order was opened for this request.",
        state: "done",
      },
    );
    return stages;
  } else if (request.status === "CANCELLED" && !workOrder) {
    stages.push(
      {
        key: "review",
        label: "Reviewed",
        detail: "The request was cancelled before a work order was opened.",
        state: "done",
      },
      {
        key: "cancelled",
        label: "Cancelled",
        detail: "The customer cancelled this request.",
        state: "done",
      },
    );
    return stages;
  } else {
    stages.push({
      key: "review",
      label: "Approved",
      detail: "A work order was opened for the job.",
      state: "done",
    });
  }

  if (workOrder) {
    const appointment = workOrder.assignment?.appointment;
    const technician = workOrder.assignment?.technician.user;
    const isScheduledVisit =
      appointment?.status === "SCHEDULED" && appointment.startTime;

    stages.push({
      key: "work-order",
      label: "Work order",
      detail: isScheduledVisit
        ? `Visit scheduled for ${formatDateTime(appointment.startTime)}${
            technician ? ` with ${technician.name}` : ""
          }.`
        : WORK_ORDER_STATUS_LABELS[workOrder.status],
      state: TERMINAL_WORK_ORDER.has(workOrder.status) ? "done" : "current",
    });
  } else if (request.status !== "CANCELLED") {
    stages.push({
      key: "work-order",
      label: "Work order",
      detail: "Opens when the request is approved.",
      state: "upcoming",
    });
  }

  if (request.status === "COMPLETED") {
    stages.push({
      key: "closed",
      label: "Completed",
      detail: "The job is finished and closed.",
      state: "done",
    });
  } else if (
    request.status === "CLOSED_NO_WORK" ||
    workOrder?.status === "CLOSED_NO_WORK"
  ) {
    stages.push({
      key: "closed",
      label: "Closed, no work",
      detail: "The service team closed the job without work.",
      state: "done",
    });
  } else if (request.status === "CANCELLED") {
    stages.push({
      key: "closed",
      label: "Cancelled",
      detail: "The work order was cancelled.",
      state: "done",
    });
  } else if (workOrder?.status === "WORK_COMPLETED") {
    stages.push({
      key: "closed",
      label: "Closing",
      detail: "The work is complete. The service team is closing the job.",
      state: "current",
    });
  } else {
    stages.push({
      key: "closed",
      label: "Completed",
      detail: "Closes when the job is finished.",
      state: "upcoming",
    });
  }

  return stages;
}

export function RequestTimeline({
  request,
}: {
  request: ServiceRequestDetail;
}) {
  const stages = buildStages(request);

  return (
    <ol className="flex flex-col">
      {stages.map((stage, index) => {
        const isLast = index === stages.length - 1;

        return (
          <li
            key={stage.key}
            className="relative flex gap-3 pb-5 last:pb-0"
            aria-current={stage.state === "current" ? "step" : undefined}
          >
            {!isLast ? (
              <span
                aria-hidden="true"
                className="absolute top-5 bottom-0 left-2.5 w-px bg-border"
              />
            ) : null}

            <span
              aria-hidden="true"
              className={cn(
                "relative z-10 mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border",
                stage.state === "done" &&
                  "border-transparent bg-signal-success-surface text-signal-success",
                stage.state === "current" &&
                  "border-primary bg-primary text-primary-foreground",
                stage.state === "upcoming" &&
                  "border-border-strong bg-surface text-muted-foreground",
              )}
            >
              {stage.state === "done" ? (
                <Check className="size-3" strokeWidth={3} />
              ) : stage.state === "current" ? (
                <span className="size-1.5 rounded-full bg-current" />
              ) : null}
            </span>

            <div className="min-w-0 flex-1">
              <p
                className={cn(
                  "text-sm",
                  stage.state === "upcoming"
                    ? "font-medium text-muted-foreground"
                    : "font-medium text-foreground",
                )}
              >
                {stage.label}
                {stage.state === "current" ? (
                  <span className="sr-only"> (current step)</span>
                ) : null}
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {stage.detail}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
