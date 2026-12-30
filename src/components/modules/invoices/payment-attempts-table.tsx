import { RefreshCw } from "lucide-react";
import { PaymentStatusBadge } from "@/components/modules/invoices/invoice-status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { Payment } from "@/types";

export function PaymentAttemptsTable({
  payments,
  isPending = false,
  isError = false,
  errorMessage,
  onRetry,
  isRetrying = false,
}: {
  payments: Payment[];
  isPending?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  isRetrying?: boolean;
}) {
  if (isPending && payments.length === 0) {
    return (
      <output aria-busy="true" className="block space-y-2">
        <span className="sr-only">Loading payment attempts</span>
        <Skeleton className="h-10 w-full rounded-md" />
        <Skeleton className="h-10 w-full rounded-md" />
      </output>
    );
  }

  if (isError && payments.length === 0) {
    return (
      <div className="rounded-md border border-border bg-surface-muted p-3">
        <p className="text-sm text-foreground">
          {errorMessage ?? "Can't load payment attempts."}
        </p>
        {onRetry ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3 min-h-11 sm:min-h-9"
            onClick={onRetry}
            disabled={isRetrying}
          >
            <RefreshCw
              aria-hidden="true"
              className={isRetrying ? "animate-spin" : undefined}
            />
            {isRetrying ? "Retrying" : "Retry"}
          </Button>
        ) : null}
      </div>
    );
  }

  if (payments.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No payment attempts yet. Attempts appear here after a bKash checkout
        starts.
      </p>
    );
  }

  const sortedPayments = [...payments].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[620px] text-left text-sm">
        <caption className="sr-only">Payment attempts</caption>
        <thead className="border-b border-border text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="pb-2 pr-3 font-medium">
              Status
            </th>
            <th scope="col" className="px-3 pb-2 text-right font-medium">
              Amount
            </th>
            <th scope="col" className="px-3 pb-2 font-medium">
              bKash transaction ID
            </th>
            <th scope="col" className="px-3 pb-2 font-medium">
              Initiated
            </th>
            <th scope="col" className="pb-2 pl-3 font-medium">
              Paid
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {sortedPayments.map((payment) => (
            <tr key={payment.id}>
              <td className="py-3 pr-3">
                <PaymentStatusBadge status={payment.status} />
              </td>
              <td className="px-3 py-3 text-right font-mono tabular-nums text-foreground">
                {formatMoney(payment.amount)}
              </td>
              <td className="px-3 py-3 font-mono text-xs tabular-nums text-foreground">
                {payment.bkashTrxId ?? "—"}
              </td>
              <td className="px-3 py-3 font-mono text-xs tabular-nums text-muted-foreground">
                {formatDateTime(payment.createdAt)}
              </td>
              <td className="py-3 pl-3 font-mono text-xs tabular-nums text-muted-foreground">
                {formatDateTime(payment.paidAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
