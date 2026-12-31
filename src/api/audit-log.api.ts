import apiClient from "@/lib/apiClient";
import type {
  ApiResponse,
  AuditLog,
  AuditLogListParams,
  AuditLogListResult,
} from "@/types";

/** Empty filters are omitted so the backend validator never sees blank values. */
function toQuery(params: AuditLogListParams): Record<string, string | number> {
  const query: Record<string, string | number> = {};

  if (params.page !== undefined) query.page = params.page;
  if (params.limit !== undefined) query.limit = params.limit;

  const entityType = params.entityType?.trim();
  if (entityType) query.entityType = entityType;

  if (params.action) query.action = params.action;

  const userId = params.userId?.trim();
  if (userId) query.userId = userId;

  if (params.from) query.from = params.from;
  if (params.to) query.to = params.to;

  if (params.sortBy) query.sortBy = params.sortBy;
  if (params.sortOrder) query.sortOrder = params.sortOrder;

  return query;
}

/** `GET /audit-logs` — admin-only paginated audit trail. */
export async function getAuditLogs(
  params: AuditLogListParams = {},
): Promise<AuditLogListResult> {
  const response = await apiClient<ApiResponse<AuditLog[]>>("/audit-logs", {
    method: "GET",
    query: toQuery(params),
  });

  return { items: response.data, meta: response.meta };
}
