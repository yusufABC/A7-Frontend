import apiClient from "@/lib/apiClient";
import type {
  ApiResponse,
  AvailableTechnician,
  PublicTechnician,
  TechnicianFeedback,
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

export interface FeedbackListParams {
  page?: number;
  limit?: number;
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

/** `GET /technicians/:id/feedbacks` — public reviews with pagination meta. */
export async function getTechnicianFeedbacks(
  id: string,
  params: FeedbackListParams = {},
): Promise<ApiResponse<TechnicianFeedback[]>> {
  const query: Record<string, number> = {};
  if (params.page !== undefined) query.page = params.page;
  if (params.limit !== undefined) query.limit = params.limit;

  return apiClient<ApiResponse<TechnicianFeedback[]>>(
    `/technicians/${id}/feedbacks`,
    { method: "GET", query },
  );
}
