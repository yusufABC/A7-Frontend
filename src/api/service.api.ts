import apiClient from "@/lib/apiClient";
import type {
  ApiResponse,
  CreateServicePayload,
  Service,
  ServiceListParams,
  UpdateServicePayload,
} from "@/types";

function toAdminQuery(
  params: ServiceListParams,
): Record<string, string | number> {
  const query: Record<string, string | number> = {};

  if (params.page !== undefined) query.page = params.page;
  if (params.limit !== undefined) query.limit = params.limit;

  const searchTerm = params.searchTerm?.trim();
  if (searchTerm) query.searchTerm = searchTerm;

  if (params.isActive !== undefined) query.isActive = params.isActive;
  if (params.sortBy) query.sortBy = params.sortBy;
  if (params.sortOrder) query.sortOrder = params.sortOrder;

  return query;
}

/** `GET /services` — public, active services only. */
export async function getPublicServices(): Promise<Service[]> {
  const response = await apiClient<ApiResponse<Service[]>>("/services", {
    method: "GET",
  });

  return response.data;
}

/** `GET /services/:id` — public detail; 404 when inactive or removed. */
export async function getServiceById(id: string): Promise<Service> {
  const response = await apiClient<ApiResponse<Service>>(`/services/${id}`, {
    method: "GET",
  });

  return response.data;
}

/** `GET /services/all` — ADMIN paginated catalog, including soft-deleted rows. */
export async function getAdminServices(
  params: ServiceListParams = {},
): Promise<ApiResponse<Service[]>> {
  return apiClient<ApiResponse<Service[]>>("/services/all", {
    method: "GET",
    query: toAdminQuery(params),
  });
}

/** `POST /services` — ADMIN creates a catalog service. */
export async function createService(
  payload: CreateServicePayload,
): Promise<Service> {
  const response = await apiClient<ApiResponse<Service>>("/services", {
    method: "POST",
    body: payload,
  });

  return response.data;
}

/** `PATCH /services/:id` — ADMIN updates fields or toggles active state. */
export async function updateService(
  id: string,
  payload: UpdateServicePayload,
): Promise<Service> {
  const response = await apiClient<ApiResponse<Service>>(`/services/${id}`, {
    method: "PATCH",
    body: payload,
  });

  return response.data;
}

/** `DELETE /services/:id` — ADMIN soft delete; requests keep their snapshot. */
export async function deleteService(id: string): Promise<Service> {
  const response = await apiClient<ApiResponse<Service>>(`/services/${id}`, {
    method: "DELETE",
  });

  return response.data;
}
