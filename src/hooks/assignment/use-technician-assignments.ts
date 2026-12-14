"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getAssignments } from "@/api/assignment.api";
import { queryKeys } from "@/hooks/query-keys";
import { getApiStatusCode } from "@/lib/apiError";
import type { AssignmentListParams } from "@/types";

export function useTechnicianAssignments(params: AssignmentListParams) {
  return useQuery({
    queryKey: queryKeys.assignments.list(params as Record<string, unknown>),
    queryFn: () => getAssignments(params),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
    retry: (failureCount, error) => {
      const status = getApiStatusCode(error);
      if (status && status < 500) return false;
      return failureCount < 1;
    },
  });
}
