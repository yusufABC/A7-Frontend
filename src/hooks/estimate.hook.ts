"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  approveEstimate,
  createEstimate,
  getWorkOrderEstimates,
  rejectEstimate,
  requestEstimateRevision,
} from "@/api/estimate.api";
import { getWorkOrders } from "@/api/work-order.api";
import { queryKeys } from "@/hooks/query-keys";
import { getApiStatusCode } from "@/lib/apiError";
import type {
  CreateEstimatePayload,
  EstimateListItem,
  EstimateListParams,
  RequestEstimateRevisionPayload,
} from "@/types/estimate.type";

function invalidateEstimateData(
  queryClient: ReturnType<typeof useQueryClient>,
  workOrderId: string,
) {
  void queryClient.invalidateQueries({
    queryKey: queryKeys.estimates.workOrder(workOrderId),
  });
  void queryClient.invalidateQueries({ queryKey: queryKeys.estimates.lists() });
  void queryClient.invalidateQueries({
    queryKey: queryKeys.workOrders.detail(workOrderId),
  });
  void queryClient.invalidateQueries({
    queryKey: queryKeys.workOrders.lists(),
  });
  void queryClient.invalidateQueries({
    queryKey: queryKeys.serviceRequests.lists(),
  });
  void queryClient.invalidateQueries({
    queryKey: ["service-requests", "detail"],
  });
  void queryClient.invalidateQueries({
    queryKey: queryKeys.analytics.summary(),
  });
  void queryClient.invalidateQueries({ queryKey: ["notifications"] });
}

function estimateRetry(failureCount: number, error: Error) {
  const status = getApiStatusCode(error);
  if (status && status < 500) return false;
  return failureCount < 1;
}

export function useWorkOrderEstimates(workOrderId: string) {
  return useQuery({
    queryKey: queryKeys.estimates.workOrder(workOrderId),
    queryFn: () => getWorkOrderEstimates(workOrderId),
    enabled: Boolean(workOrderId),
    staleTime: 15_000,
    retry: estimateRetry,
  });
}

/**
 * The backend exposes estimates per work order, not a global estimates route.
 * This view therefore loads one paginated work-order page and its estimate sets.
 */
export function useEstimates(params: EstimateListParams = {}) {
  return useQuery({
    queryKey: queryKeys.estimates.list(params as Record<string, unknown>),
    queryFn: async () => {
      const workOrders = await getWorkOrders({
        page: params.page ?? 1,
        limit: params.limit ?? 10,
        sortBy: "createdAt",
        sortOrder: "desc",
      });
      const estimatesByOrder = await Promise.all(
        workOrders.items.map(async (workOrder) => ({
          workOrder,
          estimates: await getWorkOrderEstimates(workOrder.id),
        })),
      );
      const items: EstimateListItem[] = estimatesByOrder.flatMap(
        ({ workOrder, estimates }) =>
          estimates.map((estimate) => ({
            ...estimate,
            workOrderId: workOrder.id,
            serviceName: workOrder.serviceRequest.serviceNameSnapshot,
          })),
      );
      return { items, meta: workOrders.meta };
    },
    placeholderData: keepPreviousData,
    staleTime: 15_000,
    retry: estimateRetry,
  });
}

export function useEstimateActions(workOrderId: string) {
  const queryClient = useQueryClient();
  const onSettled = () => invalidateEstimateData(queryClient, workOrderId);

  const create = useMutation({
    mutationFn: (payload: CreateEstimatePayload) =>
      createEstimate(workOrderId, payload),
    onSettled,
  });
  const approve = useMutation({
    mutationFn: (estimateId: string) => approveEstimate(estimateId),
    onSettled,
  });
  const revision = useMutation({
    mutationFn: ({
      estimateId,
      payload,
    }: {
      estimateId: string;
      payload: RequestEstimateRevisionPayload;
    }) => requestEstimateRevision(estimateId, payload),
    onSettled,
  });
  const reject = useMutation({
    mutationFn: (estimateId: string) => rejectEstimate(estimateId),
    onSettled,
  });

  return { create, approve, revision, reject };
}
