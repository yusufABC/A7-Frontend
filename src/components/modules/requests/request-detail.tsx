"use client";

import { CircleAlert, FileQuestion, Paperclip } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Breadcrumb } from "@/components/modules/public/breadcrumb";
import { ErrorPanel } from "@/components/modules/public/error-panel";
import { CancelRequestDialog } from "@/components/modules/requests/cancel-request-dialog";
import {
  RequestStatusBadge,
  WorkOrderStatusBadge,
} from "@/components/modules/requests/request-status-badge";
import { RequestTimeline } from "@/components/modules/requests/request-timeline";
import { ReviewRequestPanel } from "@/components/modules/requests/review-request-panel";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMe } from "@/hooks/auth";
import { useServiceRequest } from "@/hooks/service-request";
import { getApiErrorMessage, getApiStatusCode } from "@/lib/apiError";
import { formatDateTime, formatMoney } from "@/lib/format";

function DetailSkeleton() {
  return (
    <div aria-hidden="true">
      <Skeleton className="h-5 w-48" />
      <Skeleton className="mt-5 h-8 w-64" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <Skeleton className="h-56 w-full rounded-lg" />
          <Skeleton className="h-40 w-full rounded-lg" />
        </div>
        <Skeleton className="h-72 w-full rounded-lg" />
      </div>
    </div>
  );
}

export function RequestDetail({ basePath }: { basePath: string }) {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const query = useServiceRequest(id);
  const { data: user } = useMe();
  const request = query.data;

  const statusCode = query.isError ? getApiStatusCode(query.error) : undefined;

  if (query.isPending) return <DetailSkeleton />;

  if (statusCode === 403) {
    return (
      <div className="rounded-lg border border-border bg-surface p-6">
        <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <CircleAlert
            aria-hidden="true"
            className="size-4 text-signal-danger"
          />
          You can't view this request.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          This request belongs to another customer. Open your own requests to
          continue.
        </p>
        <Link
          href={user?.role === "CUSTOMER" ? "/customer/requests" : basePath}
          className={`${buttonVariants({ variant: "outline", size: "sm" })} mt-4`}
        >
          Back to requests
        </Link>
      </div>
    );
  }

  if (statusCode === 404) {
    return (
      <div className="rounded-lg border border-border bg-surface p-6">
        <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <FileQuestion
            aria-hidden="true"
            className="size-4 text-signal-danger"
          />
          Request not found.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          It may have been removed or the link is incomplete.
        </p>
        <Link
          href={basePath}
          className={`${buttonVariants({ variant: "outline", size: "sm" })} mt-4`}
        >
          Back to requests
        </Link>
      </div>
    );
  }

  if (query.isError) {
    return (
      <ErrorPanel
        title="Can't load this request."
        message={getApiErrorMessage(query.error)}
        onRetry={() => void query.refetch()}
        isRetrying={query.isFetching}
      />
    );
  }

  if (!request) return null;

  const canCancel =
    user?.role === "CUSTOMER" &&
    (request.status === "PENDING_REVIEW" ||
      request.workOrder?.status === "AWAITING_ASSIGNMENT");

  const canReview =
    (user?.role === "MANAGER" || user?.role === "ADMIN") &&
    request.status === "PENDING_REVIEW";

  const technician = request.workOrder?.assignment?.technician;

  return (
    <div className="flex flex-col gap-5">
      <Breadcrumb
        items={[
          {
            label: basePath.endsWith("requests")
              ? "Requests"
              : "Request review",
            href: basePath,
          },
          { label: request.serviceNameSnapshot },
        ]}
      />

      <header className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs tabular-nums text-muted-foreground">
            #{request.id.slice(0, 8)}
          </p>
          <h1 className="mt-1 text-xl text-foreground">
            {request.serviceNameSnapshot}
          </h1>
        </div>
        <RequestStatusBadge status={request.status} />
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="flex flex-col gap-5">
          <section className="rounded-lg border border-border bg-surface p-5">
            <h2 className="text-md font-semibold text-foreground">
              Request details
            </h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Description
                </dt>
                <dd className="mt-1 max-w-[68ch] text-sm text-foreground">
                  {request.description}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Price snapshot
                </dt>
                <dd className="mt-1 font-mono text-sm tabular-nums text-foreground">
                  {formatMoney(request.basePriceSnapshot)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Preferred date
                </dt>
                <dd className="mt-1 font-mono text-sm tabular-nums text-foreground">
                  {formatDateTime(request.preferredDateTime)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Created
                </dt>
                <dd className="mt-1 font-mono text-sm tabular-nums text-foreground">
                  {formatDateTime(request.createdAt)}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-lg border border-border bg-surface p-5">
            <h2 className="text-md font-semibold text-foreground">
              Service address
            </h2>
            <address className="mt-3 not-italic text-sm text-muted-foreground">
              {request.serviceAddressLine}
              <br />
              {request.serviceCity}, {request.serviceDistrict}
              {request.servicePostalCode ? ` ${request.servicePostalCode}` : ""}
            </address>
          </section>

          <section className="rounded-lg border border-border bg-surface p-5">
            <h2 className="text-md font-semibold text-foreground">
              Attachments
            </h2>
            {request.attachments && request.attachments.length > 0 ? (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {request.attachments.map((attachment) => (
                  <li key={attachment.publicId}>
                    <a
                      href={attachment.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex min-h-14 items-center gap-3 rounded-md border border-border p-3 hover:bg-accent"
                    >
                      <Paperclip
                        aria-hidden="true"
                        className="size-4 shrink-0 text-muted-foreground"
                      />
                      <span className="min-w-0 truncate text-sm font-medium text-foreground">
                        Open attachment
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                No attachments were included.
              </p>
            )}
          </section>

          {request.workOrder ? (
            <section className="rounded-lg border border-border bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-md font-semibold text-foreground">
                    Work order
                  </h2>
                  <p className="mt-1 font-mono text-xs tabular-nums text-muted-foreground">
                    #{request.workOrder.id.slice(0, 8)}
                  </p>
                </div>
                <WorkOrderStatusBadge status={request.workOrder.status} />
              </div>

              {technician ? (
                <p className="mt-4 text-sm text-muted-foreground">
                  Technician:{" "}
                  <span className="font-medium text-foreground">
                    {technician.user.name}
                  </span>
                  {request.workOrder.assignment?.appointment?.startTime ? (
                    <>
                      <br />
                      Visit:{" "}
                      <span className="font-mono tabular-nums">
                        {formatDateTime(
                          request.workOrder.assignment.appointment.startTime,
                        )}
                      </span>
                    </>
                  ) : null}
                </p>
              ) : (
                <p className="mt-4 text-sm text-muted-foreground">
                  No technician is assigned yet.
                </p>
              )}
            </section>
          ) : null}
        </div>

        <aside className="flex flex-col gap-5 lg:sticky lg:top-20">
          <section className="rounded-lg border border-border bg-surface p-5">
            <h2 className="text-md font-semibold text-foreground">Progress</h2>
            <div className="mt-4">
              <RequestTimeline request={request} />
            </div>
          </section>

          {canReview ? <ReviewRequestPanel request={request} /> : null}

          {canCancel ? (
            <CancelRequestDialog
              requestId={request.id}
              serviceName={request.serviceNameSnapshot}
            />
          ) : null}

          {request.status === "APPROVED" && request.workOrder ? (
            <div className="flex flex-col gap-2">
              <p className="rounded-md border border-border bg-surface-muted px-3 py-2.5 text-sm text-muted-foreground">
                Estimates and invoices open in their future feature screens.
              </p>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
