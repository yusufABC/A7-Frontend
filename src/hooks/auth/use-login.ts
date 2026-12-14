"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { getMe, login } from "@/api/auth.api";
import { queryKeys } from "@/hooks/query-keys";
import { resolveAfterLoginPath } from "@/lib/role-home";
import type { LoginPayload } from "@/types";

/**
 * Session write is cookie-based, so the login response has no user. Read it
 * from `/auth/me` once, cache it, then send the account to the `?next=`
 * destination or its role home.
 */
export function useLogin(nextPath?: string | null) {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (payload: LoginPayload) => login(payload),
    onSuccess: async () => {
      try {
        const user = await getMe();
        queryClient.setQueryData(queryKeys.auth.me(), user);
        router.replace(resolveAfterLoginPath(user.role, nextPath));
      } catch {
        // Cookies are set even if the probe fails; the guard retries later.
        queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
        router.replace("/");
      }
    },
  });
}
