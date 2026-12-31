import apiClient from "@/lib/apiClient";
import type {
  AdminTechnicianListItem,
  AdminUpdateTechnicianPayload,
  ApiResponse,
  AvailableTechnician,
  MyTechnicianProfileSummary,
  PublicTechnician,
  TechnicianListParams,
  TechnicianStats,
  UpdateTechnicianProfilePayload,
} from "@/types";

export async function getAvailableTechnicians(
  workOrderId: string,
): Promise<AvailableTechnician[]> {
  const response = await apiClient<ApiResponse<AvailableTechnician[]>>(
    "/technicians/available",
    { method: "GET", query: { workOrderId } },
  );
  return response.data;
}

/** `GET /technicians/me/profile` — own profile with rating summary. */
export async function getMyTechnicianProfile(): Promise<MyTechnicianProfileSummary> {
  const response = await apiClient<ApiResponse<MyTechnicianProfileSummary>>(
    "/technicians/me/profile",
    { method: "GET" },
  );
  return response.data;
}

/** `PATCH /technicians/me/profile` — update the signed-in technician profile. */
export async function updateMyTechnicianProfile(
  payload: UpdateTechnicianProfilePayload,
): Promise<MyTechnicianProfileSummary> {
  const response = await apiClient<ApiResponse<MyTechnicianProfileSummary>>(
    "/technicians/me/profile",
    { method: "PATCH", body: payload },
  );
  return response.data;
}

/** `GET /technicians/me/stats` — signed-in technician performance summary. */
export async function getMyTechnicianStats(): Promise<TechnicianStats> {
  const response = await apiClient<ApiResponse<TechnicianStats>>(
    "/technicians/me/stats",
    { method: "GET" },
  );
  return response.data;
}

/** `GET /technicians` — admin paginated technician list. */
export async function getTechnicians(
  params: TechnicianListParams = {},
): Promise<ApiResponse<AdminTechnicianListItem[]>> {
  return apiClient<ApiResponse<AdminTechnicianListItem[]>>("/technicians", {
    method: "GET",
    query: params,
  });
}

/** `PATCH /technicians/:id` — admin profile update or soft delete. */
export async function adminUpdateTechnician(
  id: string,
  payload: AdminUpdateTechnicianPayload,
): Promise<AdminTechnicianListItem> {
  const response = await apiClient<ApiResponse<AdminTechnicianListItem>>(
    `/technicians/${id}`,
    { method: "PATCH", body: payload },
  );
  return response.data;
}

/** `GET /technicians/:id` — public profile with the rating aggregate. */
export async function getPublicTechnician(
  id: string,
): Promise<PublicTechnician> {
  const response = await apiClient<ApiResponse<PublicTechnician>>(
    `/technicians/${id}`,
    { method: "GET" },
  );

  return response.data;
}
