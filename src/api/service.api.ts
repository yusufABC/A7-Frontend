import apiClient from "@/lib/apiClient";
import type { ApiResponse, Service } from "@/types";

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
