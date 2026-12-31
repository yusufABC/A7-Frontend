import apiClient from "@/lib/apiClient";
import type {
  ApiResponse,
  ApproveTechnicianApplicationPayload,
  CreateTechnicianApplicationPayload,
  RejectTechnicianApplicationPayload,
  TechnicianApplication,
  TechnicianApplicationListParams,
} from "@/types";

export async function createTechnicianApplication(
  payload: CreateTechnicianApplicationPayload,
  resume: File,
  additionalFiles: File[],
): Promise<TechnicianApplication> {
  const formData = new FormData();
  formData.append("data", JSON.stringify(payload));
  formData.append("resume", resume);
  for (const file of additionalFiles) {
    formData.append("additionalFiles", file);
  }

  const response = await apiClient<ApiResponse<TechnicianApplication>>(
    "/technician-applications",
    { method: "POST", body: formData },
  );
  return response.data;
}

export async function getMyTechnicianApplications(): Promise<
  TechnicianApplication[]
> {
  const response = await apiClient<ApiResponse<TechnicianApplication[]>>(
    "/technician-applications/me",
    { method: "GET" },
  );
  return response.data;
}

export async function withdrawTechnicianApplication(
  id: string,
): Promise<TechnicianApplication> {
  const response = await apiClient<ApiResponse<TechnicianApplication>>(
    `/technician-applications/${id}`,
    { method: "DELETE" },
  );
  return response.data;
}

export async function getTechnicianApplications(
  params: TechnicianApplicationListParams = {},
): Promise<ApiResponse<TechnicianApplication[]>> {
  const response = await apiClient<ApiResponse<TechnicianApplication[]>>(
    "/technician-applications",
    { method: "GET", query: params },
  );
  return response;
}

export async function approveTechnicianApplication(
  id: string,
  payload: ApproveTechnicianApplicationPayload,
): Promise<TechnicianApplication> {
  const response = await apiClient<ApiResponse<TechnicianApplication>>(
    `/technician-applications/${id}/approve`,
    { method: "POST", body: payload },
  );
  return response.data;
}

export async function rejectTechnicianApplication(
  id: string,
  payload: RejectTechnicianApplicationPayload,
): Promise<TechnicianApplication> {
  const response = await apiClient<ApiResponse<TechnicianApplication>>(
    `/technician-applications/${id}/reject`,
    { method: "POST", body: payload },
  );
  return response.data;
}
