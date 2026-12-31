"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { AuditActionBadge } from "@/components/modules/audit/audit-action-badge";
import {
  metadataPreview,
  shortId,
} from "@/components/modules/audit/audit-format";
import { CopyButton } from "@/components/modules/audit/copy-button";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateTime } from "@/lib/format";
import { type AuditLog, ROLE_LABELS } from "@/types";

const SKELETON_ROWS = ["a", "b", "c", "d", "e"] as const;

export function AuditTable({
  logs,
  isLoading,
  isFetching,
  page,
  totalPages,
  total,
  onPageChange,
  onRowClick,
  selectedId,
}: {
  logs: AuditLog[];
  isLoading: boolean;
  isFetching: boolean;
  page: number;
  totalPages: number;
  total?: number;
  onPageChange: (page: number) => void;
  onRowClick: (log: AuditLog) => void;
  selectedId?: string;
}) {
  return (
    <section
      aria-busy={isFetching}
      className="overflow-hidden rounded-lg border border-border bg-surface"
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>When</TableHead>
            <TableHead>Action</TableHead>
            <TableHead>Entity</TableHead>
            <TableHead>Actor</TableHead>
            <TableHead>Details</TableHead>
            <TableHead className="w-12 text-right">
              <span className="sr-only">Open details</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            SKELETON_ROWS.map((row) => (
              <TableRow key={row}>
                {["when", "action", "entity", "actor", "details", "open"].map(
                  (cell) => (
                    <TableCell key={cell}>
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                  ),
                )}
              </TableRow>
            ))
          ) : logs.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="h-36 text-center">
                <p className="font-medium text-foreground">
                  No audit logs found
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try a different action, entity, user, or date range.
                </p>
              </TableCell>
            </TableRow>
          ) : (
            logs.map((log) => (
              <TableRow
                key={log.id}
                data-state={selectedId === log.id ? "selected" : undefined}
                onClick={() => onRowClick(log)}
                className="cursor-pointer"
              >
                <TableCell className="font-mono text-xs tabular-nums text-muted-foreground">
                  {formatDateTime(log.createdAt)}
                </TableCell>
                <TableCell>
                  <AuditActionBadge action={log.action} />
                </TableCell>
                <TableCell>
                  <p className="text-sm font-medium text-foreground">
                    {log.entityType}
                  </p>
                  <p className="mt-0.5 flex items-center gap-0.5">
                    <span
                      title={log.entityId}
                      className="font-mono text-xs text-muted-foreground"
                    >
                      {shortId(log.entityId)}
                    </span>
                    <CopyButton
                      value={log.entityId}
                      label="Copy entity ID"
                      className="-my-1 size-7"
                    />
                  </p>
                </TableCell>
                <TableCell>
                  {log.user ? (
                    <>
                      <p className="text-sm font-medium text-foreground">
                        {log.user.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {ROLE_LABELS[log.user.role]}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">System</p>
                  )}
                </TableCell>
                <TableCell className="max-w-[16rem]">
                  <p
                    title={metadataPreview(log.metadata)}
                    className="truncate font-mono text-xs text-muted-foreground"
                  >
                    {metadataPreview(log.metadata)}
                  </p>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Open audit log details"
                    onClick={(event) => {
                      event.stopPropagation();
                      onRowClick(log);
                    }}
                  >
                    <ChevronRight aria-hidden="true" />
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {!isLoading ? (
        <div className="flex items-center justify-between gap-3 border-t border-border px-3 py-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1 || isFetching}
          >
            <ChevronLeft aria-hidden="true" /> Previous
          </Button>
          <span className="font-mono text-xs tabular-nums text-muted-foreground">
            Page {page} of {Math.max(totalPages, 1)}
            {total !== undefined
              ? ` · ${total.toLocaleString("en-BD")} records`
              : ""}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages || isFetching}
          >
            Next <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      ) : null}
    </section>
  );
}
