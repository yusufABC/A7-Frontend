import apiClient from "@/lib/apiClient";
import type {
  ApiMeta,
  ApiResponse,
  ServiceRequest,
  ServiceRequestDetail,
  ServiceRequestListItem,
  ServiceRequestListParams,
} from "@/types";

export interface ServiceRequestListResult {
  items: ServiceRequestListItem[];
  meta?: ApiMeta;
}

export interface CreateServiceRequestBody {
  serviceId: string;
  description: string;
  /** ISO string; omitted when the customer has no preference. */
  preferredDateTime?: string;
  attachments: File[];
}

function toQuery(
  params: ServiceRequestListParams,
): Record<string, string | number> {
  const query: Record<string, string | number> = {};

  if (params.page !== undefined) query.page = params.page;
  if (params.limit !== undefined) query.limit = params.limit;
  if (params.searchTerm?.trim()) query.searchTerm = params.searchTerm.trim();
  if (params.status) query.status = params.status;
  if (params.sortBy) query.sortBy = params.sortBy;
  if (params.sortOrder) query.sortOrder = params.sortOrder;

  return query;
}

/** `GET /service-requests` — customers see only their own rows. */
export async function getServiceRequests(
  params: ServiceRequestListParams = {},
): Promise<ServiceRequestListResult> {
  const response = await apiClient<ApiResponse<ServiceRequestListItem[]>>(
    "/service-requests",
    { method: "GET", query: toQuery(params) },
  );

  return { items: response.data, meta: response.meta };
}

/** `GET /service-requests/:id` — 403 for another customer's request. */
export async function getServiceRequestById(
  id: string,
): Promise<ServiceRequestDetail> {
  const response = await apiClient<ApiResponse<ServiceRequestDetail>>(
    `/service-requests/${id}`,
    { method: "GET" },
  );

  return response.data;
}

/** `POST /service-requests` — multipart, up to 3 attachments. */
export async function createServiceRequest(
  body: CreateServiceRequestBody,
): Promise<ServiceRequest> {
  const formData = new FormData();
  formData.append("serviceId", body.serviceId);
  formData.append("description", body.description);

  if (body.preferredDateTime) {
    formData.append("preferredDateTime", body.preferredDateTime);
  }

  for (const file of body.attachments) {
    formData.append("attachments", file);
  }

  const response = await apiClient<ApiResponse<ServiceRequest>>(
    "/service-requests",
    { method: "POST", body: formData },
  );

  return response.data;
}

/** `DELETE /service-requests/:id` — cancels while review or before assignment. */
export async function cancelServiceRequest(
  id: string,
  reason?: string,
): Promise<ServiceRequest> {
  const response = await apiClient<ApiResponse<ServiceRequest>>(
    `/service-requests/${id}`,
    {
      method: "DELETE",
      body: reason ? { reason } : {},
    },
  );

  return response.data;
}

/** `POST /service-requests/:id/approve` — creates the work order. */
export async function approveServiceRequest(
  id: string,
): Promise<ServiceRequest> {
  const response = await apiClient<ApiResponse<ServiceRequest>>(
    `/service-requests/${id}/approve`,
    { method: "POST" },
  );

  return response.data;
}

/** `POST /service-requests/:id/decline` — the reason is mandatory. */
export async function declineServiceRequest(
  id: string,
  reason: string,
): Promise<ServiceRequest> {
  const response = await apiClient<ApiResponse<ServiceRequest>>(
    `/service-requests/${id}/decline`,
    { method: "POST", body: { reason } },
  );

  return response.data;
}
