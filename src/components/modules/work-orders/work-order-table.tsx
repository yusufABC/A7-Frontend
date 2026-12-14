"use client";

import Link from "next/link";
import { useState } from "react";
import { ErrorPanel } from "@/components/modules/public/error-panel";
import { WorkOrderStatusBadge } from "@/components/modules/work-orders/work-order-status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useWorkOrders } from "@/hooks/work-order";
import { getApiErrorMessage } from "@/lib/apiError";
import { formatDateTime } from "@/lib/format";
import { WORK_ORDER_STATUSES } from "@/validation/work-order.validation";
import { WORK_ORDER_STATUS_LABELS } from "./work-order-status-badge";

export function WorkOrderTable({ basePath }: { basePath: string }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search, 300);
  const query = useWorkOrders({
    page,
    limit: 10,
    searchTerm: debouncedSearch,
    status: status
      ? (status as (typeof WORK_ORDER_STATUSES)[number])
      : undefined,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  if (query.isPending) {
    return (
      <output className="block space-y-3" aria-busy="true">
        <span className="sr-only">Loading work orders</span>
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-64 w-full rounded-lg" />
      </output>
    );
  }

  if (query.isError && !query.data) {
    return (
      <ErrorPanel
        title="Can't load work orders."
        message={getApiErrorMessage(query.error)}
        onRetry={() => void query.refetch()}
        isRetrying={query.isFetching}
      />
    );
  }

  const items = query.data?.items ?? [];
  const meta = query.data?.meta;

  return (
    <section className="space-y-4" aria-label="Work order monitor">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_240px]">
        <div>
          <label
            htmlFor="work-order-search"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Search work orders
          </label>
          <Input
            id="work-order-search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Service, customer, or description"
          />
        </div>
        <div>
          <label
            htmlFor="work-order-status"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Filter by status
          </label>
          <select
            id="work-order-status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className="h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">All statuses</option>
            {WORK_ORDER_STATUSES.map((value) => (
              <option key={value} value={value}>
                {WORK_ORDER_STATUS_LABELS[value]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {query.isError ? (
        <output className="block rounded-md border border-signal-warning bg-surface p-3 text-sm text-foreground">
          Showing saved results. Refresh failed:{" "}
          {getApiErrorMessage(query.error)}
        </output>
      ) : null}

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border-strong bg-surface p-8 text-center">
          <h2 className="text-md font-semibold text-foreground">
            No work orders found
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {search || status
              ? "Change the search or status filter."
              : "Approved service requests will appear here."}
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-surface">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Work order</TableHead>
                <TableHead scope="col">Customer</TableHead>
                <TableHead scope="col">Service area</TableHead>
                <TableHead scope="col">Appointment</TableHead>
                <TableHead scope="col">Status</TableHead>
                <TableHead scope="col">
                  <span className="sr-only">Open</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="max-w-56 whitespace-normal">
                      <p className="font-medium text-foreground">
                        {item.serviceRequest.serviceNameSnapshot}
                      </p>
                      <p className="mt-0.5 font-mono text-xs tabular-nums text-muted-foreground">
                        #{item.id.slice(0, 8)}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>{item.serviceRequest.customer.name}</TableCell>
                  <TableCell>
                    {item.serviceRequest.serviceCity},{" "}
                    {item.serviceRequest.serviceDistrict}
                  </TableCell>
                  <TableCell className="font-mono text-xs tabular-nums">
                    {formatDateTime(
                      item.assignment?.appointment?.startTime ??
                        item.serviceRequest.preferredDateTime,
                    )}
                  </TableCell>
                  <TableCell>
                    <WorkOrderStatusBadge status={item.status} />
                  </TableCell>
                  <TableCell>
                    <Button
                      render={<Link href={`${basePath}/${item.id}`} />}
                      variant="outline"
                      size="sm"
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {meta && meta.totalPages > 1 ? (
        <nav
          className="flex flex-wrap items-center justify-between gap-3"
          aria-label="Work order pages"
        >
          <p className="text-sm text-muted-foreground">
            Page{" "}
            <span className="font-mono tabular-nums text-foreground">
              {meta.page}
            </span>{" "}
            of{" "}
            <span className="font-mono tabular-nums text-foreground">
              {meta.totalPages}
            </span>{" "}
            · {meta.total} work orders
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={page <= 1 || query.isFetching}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              disabled={page >= meta.totalPages || query.isFetching}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </Button>
          </div>
        </nav>
      ) : null}
    </section>
  );
}
