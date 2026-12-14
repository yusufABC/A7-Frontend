"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  type FeedbackListParams,
  getTechnicianFeedbacks,
} from "@/api/technician.api";
import { queryKeys } from "@/hooks/query-keys";
import { getApiStatusCode } from "@/lib/apiError";

/**
 * Paginated public reviews. `keepPreviousData` keeps the current page on screen
 * while the next one loads, so paging never flashes an empty panel.
 */
export function useTechnicianFeedbacks(
  id: string,
  params: FeedbackListParams = {},
) {
  return useQuery({
    queryKey: queryKeys.technicians.feedbacks(id, { ...params }),
    queryFn: () => getTechnicianFeedbacks(id, params),
    enabled: Boolean(id),
    placeholderData: keepPreviousData,
    retry: (failureCount, error) => {
      const status = getApiStatusCode(error);
      if (status && status < 500) return false;
      return failureCount < 1;
    },
  });
}
