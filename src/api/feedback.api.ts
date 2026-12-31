import apiClient from "@/lib/apiClient";
import type {
  ApiMeta,
  ApiResponse,
  FeedbackListParams,
  SubmitFeedbackPayload,
  TechnicianFeedback,
  WorkOrderFeedback,
} from "@/types";

function toQuery(params: FeedbackListParams): Record<string, string | number> {
  const query: Record<string, string | number> = {};
  if (params.page !== undefined) query.page = params.page;
  if (params.limit !== undefined) query.limit = params.limit;
  if (params.sortBy) query.sortBy = params.sortBy;
  if (params.sortOrder) query.sortOrder = params.sortOrder;
  return query;
}

/** `POST /work-orders/:id/feedback` — customer rates the technician once. */
export async function submitFeedback(
  workOrderId: string,
  payload: SubmitFeedbackPayload,
): Promise<WorkOrderFeedback> {
  const response = await apiClient<ApiResponse<WorkOrderFeedback>>(
    `/work-orders/${workOrderId}/feedback`,
    { method: "POST", body: payload },
  );
  return response.data;
}

/** `GET /technicians/me/feedbacks` — reviews received by the signed-in technician. */
export async function getMyFeedbacks(
  params: FeedbackListParams = {},
): Promise<{ items: TechnicianFeedback[]; meta?: ApiMeta }> {
  const response = await apiClient<ApiResponse<TechnicianFeedback[]>>(
    "/technicians/me/feedbacks",
    { method: "GET", query: toQuery(params) },
  );
  return { items: response.data, meta: response.meta };
}

/** `GET /technicians/:id/feedbacks` — public reviews with pagination meta. */
export async function getTechnicianFeedbacks(
  id: string,
  params: FeedbackListParams = {},
): Promise<ApiResponse<TechnicianFeedback[]>> {
  return apiClient<ApiResponse<TechnicianFeedback[]>>(
    `/technicians/${id}/feedbacks`,
    { method: "GET", query: toQuery(params) },
  );
}
