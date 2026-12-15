"use client";

import Link from "next/link";
import { useState } from "react";
import { EstimateStatusBadge } from "@/components/modules/estimates/estimate-status-badge";
import { ErrorPanel } from "@/components/modules/public/error-panel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useEstimates } from "@/hooks/estimate.hook";
import { getApiErrorMessage } from "@/lib/apiError";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { EstimateStatus } from "@/types/estimate.type";

const statusOptions: Array<{ value: EstimateStatus | "ALL"; label: string }> = [
  { value: "ALL", label: "All statuses" },
  { value: "SENT", label: "Sent" },
  { value: "REVISION_REQUESTED", label: "Revision requested" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "SUPERSEDED", label: "Superseded" },
  { value: "EXPIRED", label: "Expired" },
];

export function ManagerEstimatesView() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<EstimateStatus | "ALL">("ALL");
  const query = useEstimates({ page, limit: 10 });
  const visibleItems = (query.data?.items ?? []).filter(
    (estimate) => status === "ALL" || estimate.status === status,
  );
  const totalPages = query.data?.meta?.totalPages ?? 1;

  if (query.isPending) {
    return (
      <output aria-busy="true" className="block space-y-3">
        <span className="sr-only">Loading estimates</span>
        <Skeleton className="h-12 w-56" />
        <Skeleton className="h-64 w-full rounded-lg" />
      </output>
    );
  }

  if (query.isError) {
    return (
      <ErrorPanel
        title="Can't load estimates."
        message={getApiErrorMessage(query.error)}
        onRetry={() => void query.refetch()}
        isRetrying={query.isFetching}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Estimates</h1>
          <p className="mt-1 max-w-[68ch] text-sm text-muted-foreground">
            Review technician estimates and open a work order for the full
            version history.
          </p>
        </div>
        <div className="w-full sm:w-56">
          <label
            htmlFor="estimate-status-filter"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Filter by status
          </label>
          <select
            id="estimate-status-filter"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as EstimateStatus | "ALL")
            }
            className="h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {query.isFetching ? (
        <output aria-live="polite" className="text-sm text-muted-foreground">
          Updating estimates…
        </output>
      ) : null}

      {visibleItems.length ? (
        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-border bg-surface-muted text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Work order
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Version
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  Total
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Created
                </th>
                <th scope="col" className="px-4 py-3">
                  <span className="sr-only">Open</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visibleItems.map((estimate) => (
                <tr key={estimate.id} className="hover:bg-accent">
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">
                      {estimate.serviceName}
                    </p>
                    <p className="mt-0.5 font-mono text-xs tabular-nums text-muted-foreground">
                      WO #{estimate.workOrderId.slice(0, 8)}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums text-foreground">
                    v{estimate.versionNumber}
                  </td>
                  <td className="px-4 py-3">
                    <EstimateStatusBadge status={estimate.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-foreground">
                    {formatMoney(estimate.totalAmount)}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-muted-foreground">
                    {formatDateTime(estimate.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/manager/work-orders/${estimate.workOrderId}`}
                      className="inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-foreground underline-offset-4 hover:bg-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      View work order
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-border bg-surface p-8 text-center">
          <p className="font-medium text-foreground">
            {status === "ALL"
              ? "No estimates on this work-order page."
              : "No estimates match this status on this page."}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {status === "ALL"
              ? "Estimates appear here after technicians send them."
              : "Try another status or check a different work-order page."}
          </p>
        </div>
      )}

      <nav
        aria-label="Estimate work-order pages"
        className="flex items-center justify-between gap-3"
      >
        <p className="text-sm text-muted-foreground">
          Work-order page {page} of {totalPages}
        </p>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            disabled={page <= 1 || query.isFetching}
            className="min-h-11"
          >
            Previous
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              setPage((current) => Math.min(totalPages, current + 1))
            }
            disabled={page >= totalPages || query.isFetching}
            className="min-h-11"
          >
            Next
          </Button>
        </div>
      </nav>
    </div>
  );
}
