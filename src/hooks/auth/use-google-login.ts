"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { googleLogin } from "@/api/auth.api";
import { queryKeys } from "@/hooks/query-keys";
import { resolveAfterLoginPath } from "@/lib/role-home";
import type { GoogleLoginPayload } from "@/types";

/** Google sign-in only finds or creates CUSTOMER accounts. */
export function useGoogleLogin(nextPath?: string | null) {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (payload: GoogleLoginPayload) => googleLogin(payload),
    onSuccess: (result) => {
      queryClient.setQueryData(queryKeys.auth.me(), {
        ...result.user,
        technician: null,
      });
      router.replace(resolveAfterLoginPath(result.user.role, nextPath));
    },
  });
}
