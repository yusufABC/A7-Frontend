"use client";

import { useQuery } from "@tanstack/react-query";
import { getPublicServices } from "@/api/service.api";
import { queryKeys } from "@/hooks/query-keys";

export function useServices() {
  return useQuery({
    queryKey: queryKeys.services.list(),
    queryFn: getPublicServices,
    staleTime: 60 * 1000,
  });
}
