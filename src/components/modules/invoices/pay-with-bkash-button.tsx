"use client";

import { ExternalLink, Loader2 } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useCheckout } from "@/hooks/payment.hook";
import { getApiErrorMessage } from "@/lib/apiError";

export function PayWithBkashButton({
  invoiceId,
  disabled = false,
  disabledReason,
}: {
  invoiceId: string;
  disabled?: boolean;
  disabledReason?: string;
}) {
  const checkout = useCheckout();
  const [isRedirecting, setIsRedirecting] = useState(false);
  const submittingRef = useRef(false);
  const busy = checkout.isPending || isRedirecting;

  const handlePay = () => {
    if (busy || disabled || submittingRef.current) return;
    submittingRef.current = true;

    checkout.mutate(invoiceId, {
      onSuccess: (data) => {
        if (!data.paymentUrl) {
          submittingRef.current = false;
          toast.add({
            type: "error",
            title: "Can't start bKash checkout",
            description:
              "The payment gateway didn't return a checkout link. Try again.",
          });
          return;
        }

        setIsRedirecting(true);
        window.location.assign(data.paymentUrl);
      },
      onError: (error) => {
        submittingRef.current = false;
        setIsRedirecting(false);
        toast.add({
          type: "error",
          title: "Can't start bKash checkout",
          description: getApiErrorMessage(error),
        });
      },
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        size="lg"
        className="w-full sm:w-fit"
        onClick={handlePay}
        disabled={disabled || busy}
        aria-busy={busy}
      >
        {busy ? (
          <Loader2 aria-hidden="true" className="animate-spin" />
        ) : (
          <ExternalLink aria-hidden="true" />
        )}
        {busy ? "Opening bKash…" : "Pay with bKash"}
      </Button>
      <p className="max-w-[60ch] text-xs leading-5 text-muted-foreground">
        {disabledReason ??
          "You'll finish the payment on bKash's secure page. The amount is set by this invoice."}
      </p>
    </div>
  );
}
