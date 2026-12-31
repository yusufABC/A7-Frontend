"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getTechnicians } from "@/api/technician.api";
import { queryKeys } from "@/hooks/query-keys";
import { getApiStatusCode } from "@/lib/apiError";
import type { TechnicianListParams } from "@/types";

export function useTechnicians(params: TechnicianListParams = {}) {
  return useQuery({
    queryKey: queryKeys.technicians.list(
      params as unknown as Record<string, unknown>,
    ),
    queryFn: () => getTechnicians(params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    retry: (failureCount, error) => {
      const status = getApiStatusCode(error);
      if (status && status < 500) return false;
      return failureCount < 1;
    },
  });
}
