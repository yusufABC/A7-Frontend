import apiClient from "@/lib/apiClient";
import type { ApiResponse } from "@/types";
import type {
  CreateEstimatePayload,
  EstimateActionResponse,
  RequestEstimateRevisionPayload,
  WorkOrderEstimate,
} from "@/types/estimate.type";

export async function createEstimate(
  workOrderId: string,
  payload: CreateEstimatePayload,
): Promise<WorkOrderEstimate> {
  const response = await apiClient<ApiResponse<WorkOrderEstimate>>(
    `/work-orders/${workOrderId}/estimates`,
    { method: "POST", body: payload },
  );
  return response.data;
}

export async function getWorkOrderEstimates(
  workOrderId: string,
): Promise<WorkOrderEstimate[]> {
  const response = await apiClient<ApiResponse<WorkOrderEstimate[]>>(
    `/work-orders/${workOrderId}/estimates`,
    { method: "GET" },
  );
  return response.data;
}

export async function approveEstimate(
  id: string,
): Promise<EstimateActionResponse> {
  const response = await apiClient<ApiResponse<EstimateActionResponse>>(
    `/estimates/${id}/approve`,
    { method: "POST" },
  );
  return response.data;
}

export async function requestEstimateRevision(
  id: string,
  payload: RequestEstimateRevisionPayload,
): Promise<EstimateActionResponse> {
  const response = await apiClient<ApiResponse<EstimateActionResponse>>(
    `/estimates/${id}/revision`,
    { method: "POST", body: payload },
  );
  return response.data;
}

export async function rejectEstimate(
  id: string,
): Promise<EstimateActionResponse> {
  const response = await apiClient<ApiResponse<EstimateActionResponse>>(
    `/estimates/${id}/reject`,
    { method: "POST" },
  );
  return response.data;
}
