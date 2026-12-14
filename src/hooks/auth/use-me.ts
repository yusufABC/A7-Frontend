"use client";

import { useQuery } from "@tanstack/react-query";
import { getMe } from "@/api/auth.api";
import { queryKeys } from "@/hooks/query-keys";
import { getApiStatusCode } from "@/lib/apiError";

/**
 * Session probe. A 401 is an expected answer, not a failure, so it is not
 * retried and the caller can render the signed-out state from `error`.
 */
export function useMe() {
  return useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: getMe,
    retry: (failureCount, error) => {
      const status = getApiStatusCode(error);
      if (status && status >= 400 && status < 500) return false;
      return failureCount < 1;
    },
    staleTime: 30 * 1000,
  });
}
