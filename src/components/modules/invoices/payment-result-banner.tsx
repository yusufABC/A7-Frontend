"use client";

import { useQueryClient } from "@tanstack/react-query";
import { CircleAlert, CircleCheck, X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { queryKeys } from "@/hooks/query-keys";
import { cn } from "@/lib/utils";

type PaymentResult = "success" | "failed";

/**
 * bKash redirects to `FRONTEND_URL?status=success|failed` without an invoice
 * id. Show the result, refresh cached invoice data, then strip the query
 * parameter while keeping the banner visible until the customer dismisses it.
 */
export function PaymentResultBanner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [result, setResult] = useState<PaymentResult | null>(null);
  const processedRef = useRef<PaymentResult | null>(null);
  const statusParam = searchParams.get("status");

  useEffect(() => {
    if (statusParam !== "success" && statusParam !== "failed") return;
    if (processedRef.current === statusParam) return;

    processedRef.current = statusParam;
    setResult(statusParam);

    const succeeded = statusParam === "success";
    toast.add({
      type: succeeded ? "success" : "error",
      title: succeeded ? "Payment completed" : "Payment failed",
      description: succeeded
        ? "bKash reported a successful payment. Open your invoices to check the latest status."
        : "bKash didn't complete the payment. Open your invoices to try again.",
    });

    void queryClient.invalidateQueries({ queryKey: queryKeys.invoices.all() });
    void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    if (succeeded) {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.workOrders.all(),
      });
      void queryClient.invalidateQueries({ queryKey: ["service-requests"] });
      void queryClient.invalidateQueries({ queryKey: ["analytics"] });
    }

    router.replace("/");
  }, [queryClient, router, statusParam]);

  if (!result) return null;

  const succeeded = result === "success";

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 pt-4 sm:px-6 lg:px-8">
      <div
        role={succeeded ? "status" : "alert"}
        className={cn(
          "flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-start sm:justify-between",
          succeeded
            ? "border-signal-success/30 bg-signal-success-surface"
            : "border-signal-danger/30 bg-signal-danger-surface",
        )}
      >
        <div className="flex items-start gap-3">
          {succeeded ? (
            <CircleCheck
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-signal-success"
            />
          ) : (
            <CircleAlert
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-signal-danger"
            />
          )}
          <div className="min-w-0">
            <p
              className={cn(
                "text-sm font-semibold",
                succeeded ? "text-signal-success" : "text-signal-danger",
              )}
            >
              {succeeded ? "Payment completed" : "Payment failed"}
            </p>
            <p className="mt-1 max-w-[64ch] text-sm leading-6 text-foreground">
              {succeeded
                ? "bKash reported a successful payment. Open your invoices to check the latest status."
                : "bKash didn't complete the payment. Open your invoices to try again."}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/customer/invoices"
            className={cn(
              buttonVariants({
                variant: succeeded ? "default" : "outline",
                size: "sm",
              }),
              "min-h-11",
            )}
          >
            {succeeded ? "View my invoices" : "Retry payment"}
          </Link>
          <button
            type="button"
            onClick={() => setResult(null)}
            aria-label="Dismiss payment message"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-foreground hover:bg-surface/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
