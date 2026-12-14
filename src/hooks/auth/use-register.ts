"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { register } from "@/api/auth.api";
import { savePendingRegistration } from "@/lib/pending-registration";
import type { RegisterPayload } from "@/types";

export function useRegister() {
  const router = useRouter();

  return useMutation({
    mutationFn: (payload: RegisterPayload) => register(payload),
    onSuccess: (_message, payload) => {
      savePendingRegistration(payload);
      router.push(`/verify-email?email=${encodeURIComponent(payload.email)}`);
    },
  });
}
