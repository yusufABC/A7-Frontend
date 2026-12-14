"use client";

import { useQuery } from "@tanstack/react-query";
import { getAssignmentById } from "@/api/assignment.api";
import { queryKeys } from "@/hooks/query-keys";
import { getApiStatusCode } from "@/lib/apiError";

export function useAssignment(id: string) {
  return useQuery({
    queryKey: queryKeys.assignments.detail(id),
    queryFn: () => getAssignmentById(id),
    enabled: Boolean(id),
    staleTime: 15_000,
    retry: (failureCount, error) => {
      const status = getApiStatusCode(error);
      if (status && status < 500) return false;
      return failureCount < 1;
    },
  });
}
