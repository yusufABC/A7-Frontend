"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  getMyFeedbacks,
  getTechnicianFeedbacks,
  submitFeedback,
} from "@/api/feedback.api";
import { queryKeys } from "@/hooks/query-keys";
import { getApiStatusCode } from "@/lib/apiError";
import type { FeedbackListParams, SubmitFeedbackPayload } from "@/types";

function feedbackRetry(failureCount: number, error: Error) {
  const status = getApiStatusCode(error);
  if (status && status < 500) return false;
  return failureCount < 1;
}

/**
 * Paginated public reviews. `keepPreviousData` keeps the current page on screen
 * while the next one loads, so paging never flashes an empty panel.
 */
export function useTechnicianFeedbacks(
  technicianId: string,
  params: FeedbackListParams = {},
) {
  return useQuery({
    queryKey: queryKeys.feedbacks.technician(technicianId, { ...params }),
    queryFn: () => getTechnicianFeedbacks(technicianId, params),
    enabled: Boolean(technicianId),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
    retry: feedbackRetry,
  });
}

/** Paginated reviews received by the signed-in technician. */
export function useMyFeedbacks(params: FeedbackListParams = {}) {
  return useQuery({
    queryKey: queryKeys.feedbacks.me({ ...params }),
    queryFn: () => getMyFeedbacks(params),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
    retry: feedbackRetry,
  });
}

/**
 * Submitting feedback changes the work order detail, the technician's public
 * profile and reviews, their own review list, and performance analytics.
 */
export function useSubmitFeedback(workOrderId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SubmitFeedbackPayload) =>
      submitFeedback(workOrderId, payload),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.feedbacks.all() }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.technicians.all(),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.workOrders.detail(workOrderId),
        }),
        queryClient.invalidateQueries({ queryKey: queryKeys.analytics.all() }),
      ]),
  });
}
