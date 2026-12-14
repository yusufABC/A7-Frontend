import apiClient from "@/lib/apiClient";
import type {
  ApiMeta,
  ApiResponse,
  AssignmentActionResponse,
  AssignmentDetail,
  AssignmentListParams,
  AssignTechnicianPayload,
  TechnicianJobAssignment,
  WorkOrderAssignmentResponse,
} from "@/types";

export interface AssignmentListResult {
  items: TechnicianJobAssignment[];
  meta?: ApiMeta;
}

/** `GET /assignments` scopes technicians to their own assignment rows. */
export async function getAssignments(
  params: AssignmentListParams = {},
): Promise<AssignmentListResult> {
  const query: Record<string, string | number> = {};
  if (params.page !== undefined) query.page = params.page;
  if (params.limit !== undefined) query.limit = params.limit;
  if (params.status) query.status = params.status;
  if (params.sortBy) query.sortBy = params.sortBy;
  if (params.sortOrder) query.sortOrder = params.sortOrder;

  const response = await apiClient<ApiResponse<TechnicianJobAssignment[]>>(
    "/assignments",
    { method: "GET", query },
  );
  return { items: response.data, meta: response.meta };
}

export async function getAssignmentById(id: string): Promise<AssignmentDetail> {
  const response = await apiClient<ApiResponse<AssignmentDetail>>(
    `/assignments/${id}`,
    { method: "GET" },
  );
  return response.data;
}

export async function acceptAssignment(
  id: string,
): Promise<AssignmentActionResponse> {
  const response = await apiClient<ApiResponse<AssignmentActionResponse>>(
    `/assignments/${id}/accept`,
    { method: "POST" },
  );
  return response.data;
}

export async function rejectAssignment(
  id: string,
  rejectionReason: string,
): Promise<AssignmentActionResponse> {
  const response = await apiClient<ApiResponse<AssignmentActionResponse>>(
    `/assignments/${id}/reject`,
    { method: "POST", body: { rejectionReason } },
  );
  return response.data;
}

export async function reassignAssignment(
  id: string,
  payload: AssignTechnicianPayload,
): Promise<AssignmentActionResponse> {
  const response = await apiClient<ApiResponse<AssignmentActionResponse>>(
    `/assignments/${id}`,
    { method: "PATCH", body: payload },
  );
  return response.data;
}

export async function assignTechnicianToWorkOrder(
  workOrderId: string,
  payload: AssignTechnicianPayload,
): Promise<WorkOrderAssignmentResponse> {
  const response = await apiClient<ApiResponse<WorkOrderAssignmentResponse>>(
    `/work-orders/${workOrderId}/assignment`,
    { method: "POST", body: payload },
  );
  return response.data;
}
