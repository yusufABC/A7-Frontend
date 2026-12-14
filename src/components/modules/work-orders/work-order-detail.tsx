"use client";

import { CircleAlert, FileQuestion, MapPin, Paperclip } from "lucide-react";
import Link from "next/link";
import { ErrorPanel } from "@/components/modules/public/error-panel";
import { ServiceReportForm } from "@/components/modules/work-orders/service-report-form";
import { WorkOrderActions } from "@/components/modules/work-orders/work-order-actions";
import { WorkOrderStatusBadge } from "@/components/modules/work-orders/work-order-status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMe } from "@/hooks/auth";
import { useWorkOrder } from "@/hooks/work-order";
import { getApiErrorMessage, getApiStatusCode } from "@/lib/apiError";
import { formatDateTime, formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

function WorkOrderSkeleton({ embedded }: { embedded: boolean }) {
  return (
    <output aria-busy="true" className="block space-y-4">
      <span className="sr-only">Loading work order</span>
      {!embedded ? <Skeleton className="h-5 w-48" /> : null}
      <Skeleton className="h-24 w-full rounded-lg" />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <Skeleton className="h-44 w-full rounded-lg" />
          <Skeleton className="h-44 w-full rounded-lg" />
        </div>
        <Skeleton className="h-56 w-full rounded-lg" />
      </div>
    </output>
  );
}

function DetailSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-border bg-surface p-4 sm:p-5">
      <h2 className="text-md font-semibold text-foreground">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function WorkOrderDetail({
  id,
  embedded = false,
}: {
  id: string;
  embedded?: boolean;
}) {
  const query = useWorkOrder(id);
  const { data: user } = useMe();
  const statusCode = query.isError ? getApiStatusCode(query.error) : undefined;

  if (query.isPending) return <WorkOrderSkeleton embedded={embedded} />;

  if (statusCode === 403 || statusCode === 404) {
    const denied = statusCode === 403;
    return (
      <div
        className="rounded-lg border border-border bg-surface p-5"
        aria-live="polite"
      >
        <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
          {denied ? (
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
          {denied ? "You can't view this work order." : "Work order not found."}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {denied
            ? "This work order isn't available to your account."
            : "It may have been removed or the link is incomplete."}
        </p>
        {user?.role === "CUSTOMER" ? (
          <Link
            href="/customer/requests"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "mt-4",
            )}
          >
            Back to requests
          </Link>
        ) : user?.role === "TECHNICIAN" ? (
          <Link
            href="/technician/jobs"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "mt-4",
            )}
          >
            Back to jobs
          </Link>
        ) : !embedded ? (
          <Link
            href={
              user?.role === "ADMIN"
                ? "/admin/work-orders"
                : "/manager/work-orders"
            }
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "mt-4",
            )}
          >
            Back to work orders
          </Link>
        ) : null}
      </div>
    );
  }

  if (query.isError) {
    return (
      <ErrorPanel
        title="Can't load this work order."
        message={getApiErrorMessage(query.error)}
        onRetry={() => void query.refetch()}
        isRetrying={query.isFetching}
      />
    );
  }

  const workOrder = query.data;
  if (!workOrder) return null;

  const request = workOrder.serviceRequest;
  const assignment = workOrder.assignment;
  const technician = assignment?.technician;
  const showInvoice =
    workOrder.status === "WORK_COMPLETED" || workOrder.status === "COMPLETED";
  const requestHref =
    user?.role === "CUSTOMER"
      ? `/customer/requests/${request.id}`
      : user?.role === "ADMIN"
        ? `/admin/requests/${request.id}`
        : `/manager/requests/${request.id}`;

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="font-mono text-xs tabular-nums text-muted-foreground">
            WO #{workOrder.id.slice(0, 8)}
          </p>
          {embedded ? (
            <h2 className="mt-1 break-words text-lg font-semibold text-foreground">
              Work order · {request.serviceNameSnapshot}
            </h2>
          ) : (
            <h1 className="mt-1 break-words text-xl font-semibold text-foreground">
              {request.serviceNameSnapshot}
            </h1>
          )}
          <p className="mt-1 text-sm text-muted-foreground">
            Created {formatDateTime(workOrder.createdAt)}
          </p>
        </div>
        <WorkOrderStatusBadge status={workOrder.status} />
      </header>

      {!embedded ? (
        <nav aria-label="Breadcrumb" className="text-sm">
          <Link
            href={
              user?.role === "TECHNICIAN"
                ? "/technician/jobs"
                : user?.role === "ADMIN"
                  ? "/admin/work-orders"
                  : "/manager/work-orders"
            }
            className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            {user?.role === "TECHNICIAN" ? "My jobs" : "Work orders"}
          </Link>
          <span aria-hidden="true" className="mx-2 text-muted-foreground">
            /
          </span>
          <span className="text-foreground">{workOrder.id.slice(0, 8)}</span>
        </nav>
      ) : null}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-4">
          <DetailSection title="Service request">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Request
                </p>
                <Link
                  href={requestHref}
                  className="mt-1 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-foreground underline underline-offset-4 hover:text-primary-hover"
                >
                  #{request.id.slice(0, 8)} · View request
                </Link>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Preferred visit
                </p>
                <p className="mt-1 font-mono text-sm tabular-nums text-foreground">
                  {formatDateTime(request.preferredDateTime)}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs font-medium text-muted-foreground">
                  Description
                </p>
                <p className="mt-1 max-w-[72ch] whitespace-pre-wrap text-sm leading-6 text-foreground">
                  {request.description}
                </p>
              </div>
            </div>
          </DetailSection>

          <DetailSection title="Customer and service address">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="font-medium text-foreground">
                  {request.customer.name}
                </p>
                <a
                  className="mt-1 block min-h-8 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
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
              <address className="flex items-start gap-2 not-italic text-sm leading-6 text-muted-foreground">
                <MapPin aria-hidden="true" className="mt-1 size-4 shrink-0" />
                <span>
                  {request.serviceAddressLine}
                  <br />
                  {request.serviceCity}, {request.serviceDistrict}
                  {request.servicePostalCode
                    ? ` ${request.servicePostalCode}`
                    : ""}
                </span>
              </address>
              <div className="sm:col-span-2 grid gap-2 border-t border-border pt-3 sm:grid-cols-2">
                <p className="text-sm text-muted-foreground">
                  Service{" "}
                  <span className="font-medium text-foreground">
                    {request.service.name}
                  </span>
                </p>
                <p className="text-sm text-muted-foreground">
                  Base price snapshot{" "}
                  <span className="font-mono tabular-nums text-foreground">
                    {formatMoney(request.basePriceSnapshot)}
                  </span>
                </p>
              </div>
            </div>
          </DetailSection>

          <DetailSection title="Assignment and appointment">
            {assignment && technician ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Technician
                  </p>
                  <p className="mt-1 font-medium text-foreground">
                    {technician.user.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {technician.professionalTitle}
                  </p>
                  {technician.user.phone ? (
                    <a
                      href={`tel:${technician.user.phone}`}
                      className="mt-1 inline-flex min-h-8 items-center text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                    >
                      {technician.user.phone}
                    </a>
                  ) : null}
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Assignment status
                  </p>
                  <p className="mt-1 text-sm text-foreground">
                    {assignment.status.toLowerCase().replaceAll("_", " ")}
                  </p>
                  <p className="mt-3 text-xs font-medium text-muted-foreground">
                    Appointment
                  </p>
                  <p className="mt-1 font-mono text-sm tabular-nums text-foreground">
                    {formatDateTime(assignment.appointment?.startTime ?? null)}
                  </p>
                  {assignment.appointment ? (
                    <p className="font-mono text-xs tabular-nums text-muted-foreground">
                      Ends {formatDateTime(assignment.appointment.endTime)}
                    </p>
                  ) : null}
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No technician has been assigned yet.
              </p>
            )}
          </DetailSection>

          <DetailSection title="Estimates">
            {workOrder.estimates.length ? (
              <ul className="space-y-3">
                {workOrder.estimates.map((estimate) => (
                  <li
                    key={estimate.id}
                    className="rounded-md border border-border p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-medium text-foreground">
                          Estimate version {estimate.versionNumber}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {formatDateTime(estimate.createdAt)}
                        </p>
                      </div>
                      <span className="rounded-full border border-border bg-surface-muted px-2.5 py-1 text-xs font-medium text-foreground">
                        {estimate.status.toLowerCase().replaceAll("_", " ")}
                      </span>
                    </div>
                    <p className="mt-3 font-mono text-sm tabular-nums text-foreground">
                      {formatMoney(estimate.totalAmount)}
                    </p>
                    <ul className="mt-2 divide-y divide-border text-sm">
                      {estimate.items.map((item) => (
                        <li
                          key={item.id}
                          className="flex flex-wrap justify-between gap-2 py-2 text-muted-foreground"
                        >
                          <span>
                            {item.name}
                            {item.customerProvided
                              ? " · customer provided"
                              : ""}
                          </span>
                          <span className="font-mono tabular-nums text-foreground">
                            {item.quantity} × {formatMoney(item.unitPrice)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                No estimate has been sent yet.
              </p>
            )}
          </DetailSection>

          {showInvoice ? (
            <DetailSection title="Invoice">
              {workOrder.invoice ? (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-xs tabular-nums text-muted-foreground">
                      #{workOrder.invoice.id.slice(0, 8)}
                    </p>
                    <span className="rounded-full border border-border bg-surface-muted px-2.5 py-1 text-xs font-medium text-foreground">
                      {workOrder.invoice.status === "PAID" ? "Paid" : "Unpaid"}
                    </span>
                  </div>
                  <ul className="mt-2 divide-y divide-border text-sm">
                    {workOrder.invoice.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex flex-wrap justify-between gap-2 py-2 text-muted-foreground"
                      >
                        <span>
                          {item.name}
                          {item.customerProvided ? " · customer provided" : ""}
                        </span>
                        <span className="font-mono tabular-nums text-foreground">
                          {formatMoney(item.lineTotal)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 flex justify-between border-t border-border pt-3 text-sm font-semibold text-foreground">
                    <span>Total</span>
                    <span className="font-mono tabular-nums">
                      {formatMoney(workOrder.invoice.totalAmount)}
                    </span>
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Issued {formatDateTime(workOrder.invoice.issuedAt)}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  The invoice is not available yet. It appears after the
                  technician submits the report.
                </p>
              )}
            </DetailSection>
          ) : null}

          {workOrder.serviceReport ? (
            <DetailSection title="Service report">
              <dl className="grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">
                    Diagnosis
                  </dt>
                  <dd className="mt-1 whitespace-pre-wrap text-sm leading-6 text-foreground">
                    {workOrder.serviceReport.diagnosis}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">
                    Work performed
                  </dt>
                  <dd className="mt-1 whitespace-pre-wrap text-sm leading-6 text-foreground">
                    {workOrder.serviceReport.workPerformed}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">
                    Labor hours
                  </dt>
                  <dd className="mt-1 font-mono text-sm tabular-nums text-foreground">
                    {workOrder.serviceReport.laborHours}
                  </dd>
                </div>
                {workOrder.serviceReport.notes ? (
                  <div>
                    <dt className="text-xs font-medium text-muted-foreground">
                      Notes
                    </dt>
                    <dd className="mt-1 whitespace-pre-wrap text-sm text-foreground">
                      {workOrder.serviceReport.notes}
                    </dd>
                  </div>
                ) : null}
              </dl>
              {workOrder.serviceReport.items.length ? (
                <ul className="mt-4 divide-y divide-border border-y border-border text-sm">
                  {workOrder.serviceReport.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex justify-between gap-2 py-2 text-foreground"
                    >
                      <span>
                        {item.name}
                        {item.customerProvided ? " · customer provided" : ""}
                      </span>
                      <span className="font-mono tabular-nums">
                        {item.quantity}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {workOrder.serviceReport.attachments?.length ? (
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {workOrder.serviceReport.attachments.map((file) => (
                    <li key={file.publicId}>
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex min-h-11 items-center gap-2 rounded-md border border-border px-3 text-sm text-foreground hover:bg-accent"
                      >
                        <Paperclip
                          aria-hidden="true"
                          className="size-4 shrink-0 text-muted-foreground"
                        />
                        <span className="truncate">Open report attachment</span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">
                  No work photos or documents were attached.
                </p>
              )}
            </DetailSection>
          ) : null}

          {user?.role === "TECHNICIAN" && workOrder.status === "IN_PROGRESS" ? (
            <DetailSection title="Submit service report">
              <ServiceReportForm id={workOrder.id} />
            </DetailSection>
          ) : null}
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-20">
          <DetailSection title="Work order status">
            <WorkOrderStatusBadge status={workOrder.status} />
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              {workOrder.status === "ARRIVED" ||
              workOrder.status === "AWAITING_ESTIMATE_APPROVAL"
                ? "The customer must approve an estimate before work can start."
                : workOrder.status === "WORK_COMPLETED"
                  ? "The report is submitted. The invoice is ready for customer payment."
                  : "Actions appear here when your role and the current status allow them."}
            </p>
          </DetailSection>
          <DetailSection title="Available actions">
            <WorkOrderActions
              id={workOrder.id}
              status={workOrder.status}
              serviceName={request.serviceNameSnapshot}
              assignment={assignment}
              preferredDateTime={request.preferredDateTime}
              durationMinutes={request.service.estimatedDurationMinutes}
            />
          </DetailSection>
          {request.attachments?.length ? (
            <DetailSection title="Request attachments">
              <ul className="space-y-2">
                {request.attachments.map((file) => (
                  <li key={file.publicId}>
                    <a
                      href={file.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex min-h-11 items-center gap-2 rounded-md border border-border px-3 text-sm text-foreground hover:bg-accent"
                    >
                      <Paperclip
                        aria-hidden="true"
                        className="size-4 shrink-0 text-muted-foreground"
                      />
                      <span className="truncate">Open request attachment</span>
                    </a>
                  </li>
                ))}
              </ul>
            </DetailSection>
          ) : null}
          {workOrder.feedback ? (
            <DetailSection title="Customer feedback">
              <p className="font-mono text-sm tabular-nums text-foreground">
                {workOrder.feedback.rating} / 5
              </p>
              {workOrder.feedback.comment ? (
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                  {workOrder.feedback.comment}
                </p>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">
                  No written comment.
                </p>
              )}
            </DetailSection>
          ) : null}
          {user?.role === "CUSTOMER" ? (
            <Link
              href="/customer/requests"
              className="inline-flex min-h-11 items-center justify-center rounded-md border border-border bg-surface px-4 text-sm font-medium text-foreground hover:bg-accent"
            >
              Back to requests
            </Link>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
