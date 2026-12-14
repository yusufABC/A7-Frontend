"use client";

import { CalendarClock, CircleAlert, FileQuestion, MapPin } from "lucide-react";
import Link from "next/link";
import { AcceptRejectButtons } from "@/components/modules/assignments/accept-reject-buttons";
import { ErrorPanel } from "@/components/modules/public/error-panel";
import { WorkOrderStatusBadge } from "@/components/modules/work-orders/work-order-status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAssignment } from "@/hooks/assignment";
import { getApiErrorMessage, getApiStatusCode } from "@/lib/apiError";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export function AssignmentDetail({ id }: { id: string }) {
  const query = useAssignment(id);
  const statusCode = query.isError ? getApiStatusCode(query.error) : undefined;

  if (query.isPending) {
    return (
      <output className="block space-y-4" aria-busy="true">
        <span className="sr-only">Loading assignment</span>
        <Skeleton className="h-24 w-full rounded-lg" />
        <Skeleton className="h-64 w-full rounded-lg" />
      </output>
    );
  }

  if (statusCode === 403 || statusCode === 404) {
    const forbidden = statusCode === 403;
    return (
      <section
        className="rounded-lg border border-border bg-surface p-5"
        aria-live="polite"
      >
        <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
          {forbidden ? (
            <CircleAlert
              aria-hidden="true"
              className="size-4 text-signal-danger"
            />
          ) : (
            <FileQuestion
              aria-hidden="true"
              className="size-4 text-signal-danger"
            />
          )}
          {forbidden
            ? "You can't view this assignment."
            : "Assignment not found."}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {forbidden
            ? "This assignment belongs to another technician or isn't available to your account."
            : "It may have been removed or the link is incomplete."}
        </p>
        <Link
          href="/technician/assignments"
          className={cn(buttonVariants({ variant: "outline" }), "mt-4")}
        >
          Back to assignments
        </Link>
      </section>
    );
  }

  if (query.isError) {
    return (
      <ErrorPanel
        title="Can't load this assignment."
        message={getApiErrorMessage(query.error)}
        onRetry={() => void query.refetch()}
        isRetrying={query.isFetching}
      />
    );
  }

  const assignment = query.data;
  if (!assignment) return null;

  const request = assignment.workOrder.serviceRequest;
  const appointment = assignment.appointment;

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="font-mono text-xs tabular-nums text-muted-foreground">
            Assignment #{assignment.id.slice(0, 8)} · WO #
            {assignment.workOrder.id.slice(0, 8)}
          </p>
          <h1 className="mt-1 break-words text-2xl font-semibold text-foreground">
            {request.serviceNameSnapshot}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {assignment.technician.professionalTitle}
          </p>
        </div>
        <WorkOrderStatusBadge status={assignment.workOrder.status} />
      </header>

      <nav aria-label="Breadcrumb" className="text-sm">
        <Link
          href="/technician/assignments"
          className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Assignments
        </Link>
        <span aria-hidden="true" className="mx-2 text-muted-foreground">
          /
        </span>
        <span className="text-foreground">{assignment.id.slice(0, 8)}</span>
      </nav>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <section className="rounded-lg border border-border bg-surface p-4 sm:p-5">
            <h2 className="text-md font-semibold text-foreground">
              Visit details
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Appointment
                </p>
                <p className="mt-2 flex items-start gap-2 text-sm text-foreground">
                  <CalendarClock
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                  />
                  <span>
                    {appointment
                      ? formatDateTime(appointment.startTime)
                      : "No active appointment"}
                    {appointment ? (
                      <span className="block text-muted-foreground">
                        Ends {formatDateTime(appointment.endTime)}
                      </span>
                    ) : null}
                  </span>
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Service address
                </p>
                <address className="mt-2 flex items-start gap-2 text-sm leading-6 text-foreground not-italic">
                  <MapPin
                    aria-hidden="true"
                    className="mt-1 size-4 shrink-0 text-muted-foreground"
                  />
                  <span>
                    {request.serviceAddressLine}
                    <br />
                    {request.serviceCity}, {request.serviceDistrict}
                    {request.servicePostalCode
                      ? ` ${request.servicePostalCode}`
                      : ""}
                  </span>
                </address>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Customer
                </p>
                <p className="mt-1 font-medium text-foreground">
                  {request.customer.name}
                </p>
                <a
                  className="mt-1 inline-flex min-h-8 items-center text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  href={`mailto:${request.customer.email}`}
                >
                  {request.customer.email}
                </a>
                {request.customer.phone ? (
                  <a
                    className="block min-h-8 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                    href={`tel:${request.customer.phone}`}
                  >
                    {request.customer.phone}
                  </a>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No phone number provided
                  </p>
                )}
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Service
                </p>
                <p className="mt-1 text-sm text-foreground">
                  {request.service.name}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Required skill: {request.service.requiredSkill}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs font-medium text-muted-foreground">
                  Request details
                </p>
                <p className="mt-1 max-w-[72ch] whitespace-pre-wrap text-sm leading-6 text-foreground">
                  {request.description}
                </p>
              </div>
            </div>
          </section>

          {assignment.rejectionReason ? (
            <section className="rounded-lg border border-signal-warning bg-surface p-4">
              <h2 className="text-sm font-semibold text-foreground">
                Previous rejection reason
              </h2>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                {assignment.rejectionReason}
              </p>
            </section>
          ) : null}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20">
          <section className="rounded-lg border border-border bg-surface p-4 sm:p-5">
            <h2 className="text-md font-semibold text-foreground">
              Assignment status
            </h2>
            <p className="mt-2 text-sm text-foreground">
              {assignment.status.toLowerCase()}
            </p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {assignment.status === "PENDING"
                ? "Accept the assignment to confirm the visit, or reject it with a reason for the dispatcher."
                : "This assignment has already been processed."}
            </p>
            <div className="mt-4">
              <AcceptRejectButtons
                assignmentId={assignment.id}
                canRespond={assignment.status === "PENDING"}
              />
            </div>
          </section>
          <Link
            href={`/technician/jobs/${assignment.workOrder.id}`}
            className={cn(buttonVariants({ variant: "outline" }), "w-full")}
          >
            Open work order
          </Link>
        </aside>
      </div>
    </div>
  );
}
