"use client";

import { useQuery } from "@tanstack/react-query";
import { getMyTechnicianProfile } from "@/api/technician.api";
import { queryKeys } from "@/hooks/query-keys";
import { getApiStatusCode } from "@/lib/apiError";

/** Own technician profile, used for the rating summary on the reviews page. */
export function useMyTechnicianProfile() {
  return useQuery({
    queryKey: queryKeys.technicians.myProfile(),
    queryFn: getMyTechnicianProfile,
    staleTime: 60_000,
    retry: (failureCount, error) => {
      const status = getApiStatusCode(error);
      if (status && status < 500) return false;
      return failureCount < 1;
    },
  });
}
