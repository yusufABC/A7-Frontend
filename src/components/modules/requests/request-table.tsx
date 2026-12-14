"use client";

import { cn } from "cn";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  RequestStatusBadge,
  WORK_ORDER_STATUS_LABELS,
} from "@/components/modules/requests/request-status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatDateTime } from "@/lib/format";
import type { ApiMeta, ServiceRequestListItem } from "@/types";

const SKELETON_ROWS = ["a", "b", "c", "d", "e"] as const;

interface RequestTableProps {
  rows: ServiceRequestListItem[];
  basePath: string;
  showCustomer: boolean;
  isPending: boolean;
  meta?: ApiMeta;
  page: number;
  onPageChange: (page: number) => void;
  emptyTitle: string;
  emptyHint: string;
  emptyAction?: ReactNode;
}

function idLabel(id: string): string {
  return `#${id.slice(0, 8)}`;
}

function RequestTableSkeleton({ showCustomer }: { showCustomer: boolean }) {
  return (
    <div aria-hidden="true" className="relative w-full overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Service</TableHead>
            {showCustomer ? <TableHead>Customer</TableHead> : null}
            <TableHead>Status</TableHead>
            <TableHead className="hidden md:table-cell">Preferred</TableHead>
            <TableHead className="hidden lg:table-cell">Created</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {SKELETON_ROWS.map((key) => (
            <TableRow key={key}>
              <TableCell>
                <Skeleton className="h-4 w-40" />
              </TableCell>
              {showCustomer ? (
                <TableCell>
                  <Skeleton className="h-4 w-28" />
                </TableCell>
              ) : null}
              <TableCell>
                <Skeleton className="h-6 w-28 rounded-full" />
              </TableCell>
              <TableCell className="hidden md:table-cell">
                <Skeleton className="h-4 w-24" />
              </TableCell>
              <TableCell className="hidden lg:table-cell">
                <Skeleton className="h-4 w-24" />
              </TableCell>
              <TableCell>
                <Skeleton className="ml-auto h-4 w-12" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

/**
 * Request queue table. The service name is the row link; the right-most action
 * repeats it for pointer and assistive-technology clarity. Rows never rely on
 * color alone — status is a labelled badge.
 */
export function RequestTable({
  rows,
  basePath,
  showCustomer,
  isPending,
  meta,
  page,
  onPageChange,
  emptyTitle,
  emptyHint,
  emptyAction,
}: RequestTableProps) {
  if (isPending) return <RequestTableSkeleton showCustomer={showCustomer} />;

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 px-4 py-14 text-center">
        <span
          aria-hidden="true"
          className="flex size-11 items-center justify-center rounded-full border border-border bg-surface-muted"
        >
          <ClipboardList className="size-5 text-muted-foreground" />
        </span>
        <p className="text-sm font-semibold text-foreground">{emptyTitle}</p>
        <p className="max-w-[46ch] text-sm text-muted-foreground">
          {emptyHint}
        </p>
        {emptyAction ? <div className="mt-1">{emptyAction}</div> : null}
      </div>
    );
  }

  const total = meta?.total ?? rows.length;
  const totalPages = Math.max(meta?.totalPages ?? 1, 1);
  const limit = meta?.limit ?? rows.length;
  const firstRow = (page - 1) * limit + 1;
  const lastRow = Math.min(page * limit, total);

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Service</TableHead>
            {showCustomer ? <TableHead>Customer</TableHead> : null}
            <TableHead>Status</TableHead>
            <TableHead className="hidden md:table-cell">Preferred</TableHead>
            <TableHead className="hidden lg:table-cell">Created</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((request) => {
            const href = `${basePath}/${request.id}`;

            return (
              <TableRow key={request.id}>
                <TableCell>
                  <Link
                    href={href}
                    className="font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    {request.serviceNameSnapshot}
                  </Link>
                  <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                    {idLabel(request.id)}
                  </p>
                </TableCell>
                {showCustomer ? (
                  <TableCell>
                    <span className="block max-w-40 truncate">
                      {request.customer.name}
                    </span>
                    <span className="mt-0.5 block max-w-40 truncate text-xs text-muted-foreground lg:hidden">
                      {request.customer.email}
                    </span>
                  </TableCell>
                ) : null}
                <TableCell>
                  <RequestStatusBadge status={request.status} />
                  {request.workOrder ? (
                    <span className="mt-1 block text-xs text-muted-foreground">
                      Work order:{" "}
                      {WORK_ORDER_STATUS_LABELS[request.workOrder.status]}
                    </span>
                  ) : null}
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  <span className="font-mono text-xs tabular-nums">
                    {formatDateTime(request.preferredDateTime)}
                  </span>
                </TableCell>
                <TableCell className="hidden lg:table-cell">
                  <span className="font-mono text-xs tabular-nums">
                    {formatDate(request.createdAt)}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <Link
                    href={href}
                    aria-label={`Open request for ${request.serviceNameSnapshot}`}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "max-sm:h-11",
                    )}
                  >
                    Open
                    <ArrowUpRight aria-hidden="true" />
                  </Link>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      <div className="flex flex-col gap-3 border-t border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          Showing{" "}
          <span className="font-mono tabular-nums text-foreground">
            {firstRow}–{lastRow}
          </span>{" "}
          of{" "}
          <span className="font-mono tabular-nums text-foreground">
            {total}
          </span>
        </p>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="max-sm:h-11"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
          >
            <ChevronLeft aria-hidden="true" />
            Previous
          </Button>
          <span className="font-mono text-xs tabular-nums text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="max-sm:h-11"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
          >
            Next
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      </div>
    </>
  );
}
