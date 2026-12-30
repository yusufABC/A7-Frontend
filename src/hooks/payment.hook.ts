"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createBkashCheckout, getInvoicePayments } from "@/api/payment.api";
import { queryKeys } from "@/hooks/query-keys";
import { getApiStatusCode } from "@/lib/apiError";
import type { Payment } from "@/types";

function paymentRetry(failureCount: number, error: Error) {
  const status = getApiStatusCode(error);
  if (status && status < 500) return false;
  return failureCount < 1;
}

export function useInvoicePayments(invoiceId: string, enabled = true) {
  return useQuery<Payment[]>({
    queryKey: queryKeys.invoices.payments(invoiceId),
    queryFn: () => getInvoicePayments(invoiceId),
    enabled: Boolean(invoiceId) && enabled,
    staleTime: 15_000,
    retry: paymentRetry,
  });
}

export function useCheckout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (invoiceId: string) => createBkashCheckout(invoiceId),
    onError: (_error, invoiceId) => {
      // A failed gateway start still leaves a FAILED attempt in the history.
      void queryClient.invalidateQueries({
        queryKey: queryKeys.invoices.payments(invoiceId),
      });
    },
  });
}
