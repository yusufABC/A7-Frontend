"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getAuditLogs } from "@/api/audit-log.api";
import { queryKeys } from "@/hooks/query-keys";
import { getApiStatusCode } from "@/lib/apiError";
import type { AuditLogListParams, AuditLogListResult } from "@/types";

function auditLogRetry(failureCount: number, error: Error) {
  const status = getApiStatusCode(error);
  if (status && status < 500) return false;
  return failureCount < 1;
}

/**
 * Paged audit trail. `keepPreviousData` keeps the current rows visible while
 * the next page or filter result loads, including while a date range is fixed.
 */
export function useAuditLogs(
  params: AuditLogListParams,
  options: { enabled?: boolean } = {},
) {
  return useQuery<AuditLogListResult>({
    queryKey: queryKeys.auditLogs.list(
      params as unknown as Record<string, unknown>,
    ),
    queryFn: () => getAuditLogs(params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    enabled: options.enabled ?? true,
    retry: auditLogRetry,
  });
}
