"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { verifyEmail } from "@/api/auth.api";
import { queryKeys } from "@/hooks/query-keys";
import { clearPendingRegistration } from "@/lib/pending-registration";
import { getRoleHome } from "@/lib/role-home";
import type { VerifyEmailPayload } from "@/types";

/**
 * Verification creates the account and sets the cookies, so the returned user
 * can seed the `/auth/me` cache and skip a second round trip.
 */
export function useVerifyEmail() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (payload: VerifyEmailPayload) => verifyEmail(payload),
    onSuccess: (result) => {
      clearPendingRegistration();
      queryClient.setQueryData(queryKeys.auth.me(), {
        ...result.user,
        technician: null,
      });
      router.replace(getRoleHome(result.user.role));
    },
  });
}
