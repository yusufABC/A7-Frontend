import apiClient from "@/lib/apiClient";
import type {
  ApiMeta,
  ApiResponse,
  ServiceReportPayload,
  WorkOrderDetail,
  WorkOrderEstimate,
  WorkOrderInvoice,
  WorkOrderListItem,
  WorkOrderListParams,
} from "@/types";

export interface WorkOrderListResult {
  items: WorkOrderListItem[];
  meta?: ApiMeta;
}

function toQuery(params: WorkOrderListParams): Record<string, string | number> {
  const query: Record<string, string | number> = {};
  if (params.page !== undefined) query.page = params.page;
  if (params.limit !== undefined) query.limit = params.limit;
  if (params.status) query.status = params.status;
  if (params.searchTerm?.trim()) query.searchTerm = params.searchTerm.trim();
  if (params.sortBy) query.sortBy = params.sortBy;
  if (params.sortOrder) query.sortOrder = params.sortOrder;
  return query;
}

/** Manager/Admin work-order monitor. */
export async function getWorkOrders(
  params: WorkOrderListParams = {},
): Promise<WorkOrderListResult> {
  const response = await apiClient<ApiResponse<WorkOrderListItem[]>>(
    "/work-orders",
    { method: "GET", query: toQuery(params) },
  );
  return { items: response.data, meta: response.meta };
}

/** Role and ownership checks are enforced by the API. */
export async function getWorkOrderById(id: string): Promise<WorkOrderDetail> {
  const response = await apiClient<ApiResponse<WorkOrderDetail>>(
    `/work-orders/${id}`,
    { method: "GET" },
  );
  return response.data;
}

export async function markWorkOrderArrived(
  id: string,
): Promise<WorkOrderSummaryResponse> {
  const response = await apiClient<ApiResponse<WorkOrderSummaryResponse>>(
    `/work-orders/${id}/arrive`,
    { method: "POST" },
  );
  return response.data;
}

export async function startWorkOrder(
  id: string,
): Promise<WorkOrderSummaryResponse> {
  const response = await apiClient<ApiResponse<WorkOrderSummaryResponse>>(
    `/work-orders/${id}/start`,
    { method: "POST" },
  );
  return response.data;
}

export async function cancelWorkOrder(
  id: string,
  reason: string,
): Promise<WorkOrderSummaryResponse> {
  const response = await apiClient<ApiResponse<WorkOrderSummaryResponse>>(
    `/work-orders/${id}/cancel`,
    { method: "POST", body: { reason } },
  );
  return response.data;
}

export async function submitServiceReport(
  id: string,
  payload: ServiceReportPayload,
): Promise<unknown> {
  const formData = new FormData();
  const { attachments, ...data } = payload;
  formData.append("data", JSON.stringify(data));
  for (const file of attachments) formData.append("attachments", file);

  const response = await apiClient<ApiResponse<unknown>>(
    `/work-orders/${id}/report`,
    { method: "POST", body: formData },
  );
  return response.data;
}

export async function getWorkOrderEstimates(
  id: string,
): Promise<WorkOrderEstimate[]> {
  const response = await apiClient<ApiResponse<WorkOrderEstimate[]>>(
    `/work-orders/${id}/estimates`,
    { method: "GET" },
  );
  return response.data;
}

export async function getWorkOrderInvoice(
  id: string,
): Promise<WorkOrderInvoice> {
  const response = await apiClient<ApiResponse<WorkOrderInvoice>>(
    `/work-orders/${id}/invoice`,
    { method: "GET" },
  );
  return response.data;
}

type WorkOrderSummaryResponse = Pick<WorkOrderDetail, "id" | "status">;
