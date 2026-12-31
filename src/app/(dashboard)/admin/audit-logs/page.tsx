"use client";

import { useState } from "react";
import { AuditDetailSheet } from "@/components/modules/audit/audit-detail-sheet";
import { AuditFilters } from "@/components/modules/audit/audit-filters";
import { AuditTable } from "@/components/modules/audit/audit-table";
import { ErrorPanel } from "@/components/modules/public/error-panel";
import { useAuditLogs } from "@/hooks/audit-log.hook";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { getApiErrorMessage } from "@/lib/apiError";
import type { AuditAction, AuditLog, AuditLogListParams } from "@/types";

const PAGE_SIZE = 10;

/** Local start-of-day -> ISO string. Empty returns undefined (omitted). */
function startOfDayIso(value: string): string | undefined {
  if (!value) return undefined;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

/** Local end-of-day -> ISO string so the chosen "to" date is inclusive. */
function endOfDayIso(value: string): string | undefined {
  if (!value) return undefined;
  const date = new Date(`${value}T23:59:59.999`);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export default function AdminAuditLogsPage() {
  const [action, setAction] = useState<AuditAction | undefined>(undefined);
  const [entityType, setEntityType] = useState("");
  const debouncedEntityType = useDebouncedValue(entityType, 300);
  const [userId, setUserId] = useState("");
  const debouncedUserId = useDebouncedValue(userId, 300);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const dateError =
    fromDate && toDate && fromDate > toDate
      ? "The start date must be on or before the end date."
      : undefined;

  const params: AuditLogListParams = {
    page,
    limit: PAGE_SIZE,
    action,
    entityType: debouncedEntityType.trim() || undefined,
    userId: debouncedUserId.trim() || undefined,
    from: startOfDayIso(fromDate),
    to: endOfDayIso(toDate),
    sortBy: "createdAt",
    sortOrder: "desc",
  };

  const logsQuery = useAuditLogs(params, { enabled: !dateError });
  const meta = logsQuery.data?.meta;

  const updateFilter = (apply: () => void) => {
    apply();
    setPage(1);
  };

  return (
    <section className="flex flex-col gap-5">
      <header className="border-b border-border pb-5">
        <h1 className="text-xl font-semibold text-foreground">Audit logs</h1>
        <p className="mt-2 max-w-[68ch] text-sm leading-6 text-muted-foreground">
          Inspect who changed what across requests, work orders, payments, and
          accounts.
        </p>
      </header>

      <AuditFilters
        action={action}
        onActionChange={(value) => updateFilter(() => setAction(value))}
        entityType={entityType}
        onEntityTypeChange={(value) => updateFilter(() => setEntityType(value))}
        userId={userId}
        onUserIdChange={(value) => updateFilter(() => setUserId(value))}
        fromDate={fromDate}
        onFromDateChange={(value) => updateFilter(() => setFromDate(value))}
        toDate={toDate}
        onToDateChange={(value) => updateFilter(() => setToDate(value))}
        dateError={dateError}
        onClear={() =>
          updateFilter(() => {
            setAction(undefined);
            setEntityType("");
            setUserId("");
            setFromDate("");
            setToDate("");
          })
        }
      />

      {logsQuery.isError ? (
        <ErrorPanel
          title="Can't load audit logs"
          message={getApiErrorMessage(logsQuery.error)}
          onRetry={() => void logsQuery.refetch()}
          isRetrying={logsQuery.isFetching}
        />
      ) : (
        <AuditTable
          logs={logsQuery.data?.items ?? []}
          isLoading={logsQuery.isPending}
          isFetching={logsQuery.isFetching}
          page={page}
          totalPages={meta?.totalPages ?? 1}
          total={meta?.total}
          onPageChange={setPage}
          onRowClick={(log) => {
            setSelectedLog(log);
            setSheetOpen(true);
          }}
          selectedId={sheetOpen ? selectedLog?.id : undefined}
        />
      )}

      <AuditDetailSheet
        log={selectedLog}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
      />
    </section>
  );
}
