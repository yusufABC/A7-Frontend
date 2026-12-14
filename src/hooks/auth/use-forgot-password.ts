"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { forgotPassword } from "@/api/auth.api";
import type { ForgotPasswordPayload } from "@/types";

export function useForgotPassword() {
  const router = useRouter();

  return useMutation({
    mutationFn: (payload: ForgotPasswordPayload) => forgotPassword(payload),
    onSuccess: (_message, payload) => {
      // Carry the email forward so the reset form does not ask for it again.
      router.push(`/reset-password?email=${encodeURIComponent(payload.email)}`);
    },
  });
}
