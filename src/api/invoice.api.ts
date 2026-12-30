import apiClient from "@/lib/apiClient";
import type {
  ApiResponse,
  InvoiceListParams,
  InvoiceListResult,
  WorkOrderInvoice,
} from "@/types";

function toQuery(params: InvoiceListParams): Record<string, string | number> {
  const query: Record<string, string | number> = {};
  if (params.page !== undefined) query.page = params.page;
  if (params.limit !== undefined) query.limit = params.limit;
  if (params.sortBy) query.sortBy = params.sortBy;
  if (params.sortOrder) query.sortOrder = params.sortOrder;
  return query;
}

/** `GET /invoices` — managers and admins see every issued invoice. */
export async function getInvoices(
  params: InvoiceListParams = {},
): Promise<InvoiceListResult> {
  const response = await apiClient<ApiResponse<InvoiceListResult["items"]>>(
    "/invoices",
    { method: "GET", query: toQuery(params) },
  );
  return { items: response.data, meta: response.meta };
}

/**
 * `GET /invoices/work-order/:workOrderId` — returns the invoice with items and
 * payment attempts. Allowed for the owning customer, assigned technician,
 * manager, and admin.
 */
export async function getInvoiceByWorkOrderId(
  workOrderId: string,
): Promise<WorkOrderInvoice> {
  const response = await apiClient<ApiResponse<WorkOrderInvoice>>(
    `/invoices/work-order/${workOrderId}`,
    { method: "GET" },
  );
  return response.data;
}
