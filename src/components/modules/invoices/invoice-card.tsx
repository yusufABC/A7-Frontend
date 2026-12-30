"use client";

import { CircleCheck } from "lucide-react";
import { InvoiceItemsTable } from "@/components/modules/invoices/invoice-items-table";
import { InvoiceStatusBadge } from "@/components/modules/invoices/invoice-status-badge";
import { PayWithBkashButton } from "@/components/modules/invoices/pay-with-bkash-button";
import { PaymentAttemptsTable } from "@/components/modules/invoices/payment-attempts-table";
import { useInvoicePayments } from "@/hooks/payment.hook";
import { getApiErrorMessage } from "@/lib/apiError";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { Role, WorkOrderInvoice } from "@/types";

const CHECKOUT_WINDOW_MS = 30 * 60 * 1000;

export function InvoiceCard({
  invoice,
  viewerRole,
  showPayments = true,
}: {
  invoice: WorkOrderInvoice;
  viewerRole: Role | undefined;
  showPayments?: boolean;
}) {
  const showAttempts =
    showPayments && viewerRole !== undefined && viewerRole !== "TECHNICIAN";
  const canLoadPayments = showAttempts;
  const paymentsQuery = useInvoicePayments(invoice.id, canLoadPayments);

  const fallbackPayments = invoice.payments ?? [];
  const payments = paymentsQuery.data ?? fallbackPayments;
  const sortedPayments = [...payments].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  const paymentsPending =
    canLoadPayments && paymentsQuery.isPending && fallbackPayments.length === 0;
  const paymentsError =
    canLoadPayments &&
    paymentsQuery.isError &&
    paymentsQuery.data === undefined &&
    fallbackPayments.length === 0;

  const paidPayment = sortedPayments.find(
    (payment) => payment.status === "PAID",
  );
  const transactionId = paidPayment?.bkashTrxId ?? null;
  const isCustomer = viewerRole === "CUSTOMER";

  const activeUnpaidPayment =
    invoice.status === "UNPAID"
      ? sortedPayments.find(
          (payment) =>
            payment.status === "UNPAID" &&
            Date.now() - new Date(payment.createdAt).getTime() <
              CHECKOUT_WINDOW_MS,
        )
      : undefined;
  const retryAfter = activeUnpaidPayment
    ? new Date(
        new Date(activeUnpaidPayment.createdAt).getTime() + CHECKOUT_WINDOW_MS,
      )
    : null;
  const payDisabledReason = retryAfter
    ? `A bKash checkout is already open. Try again after ${formatDateTime(retryAfter)}.`
    : undefined;

  return (
    <div>
      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-mono text-xs tabular-nums text-muted-foreground">
            Invoice #{invoice.id.slice(0, 8)}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Issued {formatDateTime(invoice.issuedAt)}
          </p>
        </div>
        <InvoiceStatusBadge status={invoice.status} />
      </div>

      {invoice.status === "PAID" ? (
        <div className="mt-4 flex items-start gap-2 rounded-md border border-signal-success/30 bg-signal-success-surface p-3">
          <CircleCheck
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-signal-success"
          />
          <div className="min-w-0 text-sm">
            <p className="font-medium text-signal-success">
              Paid on {formatDateTime(invoice.paidAt)}
            </p>
            {transactionId ? (
              <p className="mt-1 break-all font-mono text-xs tabular-nums text-foreground">
                bKash transaction ID: {transactionId}
              </p>
            ) : canLoadPayments && paymentsQuery.isPending ? (
              <p className="mt-1 text-xs text-muted-foreground">
                Loading transaction ID…
              </p>
            ) : canLoadPayments && !paymentsQuery.isError ? (
              <p className="mt-1 text-xs text-muted-foreground">
                Transaction ID not provided.
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="mt-5">
        <h3 className="text-sm font-semibold text-foreground">Line items</h3>
        <div className="mt-2">
          <InvoiceItemsTable items={invoice.items} />
        </div>
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-border pt-4">
        <span className="text-sm font-semibold text-foreground">Total</span>
        <span className="font-mono text-lg font-semibold tabular-nums text-foreground">
          {formatMoney(invoice.totalAmount)}
        </span>
      </div>

      {invoice.status === "UNPAID" && viewerRole ? (
        <div className="mt-5 border-t border-border pt-4">
          {isCustomer ? (
            <PayWithBkashButton
              invoiceId={invoice.id}
              disabled={Boolean(payDisabledReason)}
              disabledReason={payDisabledReason}
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              Only the customer can pay this invoice.
            </p>
          )}
        </div>
      ) : null}

      {showAttempts ? (
        <div className="mt-6 border-t border-border pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-foreground">
              Payment attempts
            </h3>
            {canLoadPayments &&
            paymentsQuery.isFetching &&
            !paymentsQuery.isPending ? (
              <span className="text-xs text-muted-foreground">Refreshing…</span>
            ) : null}
          </div>
          <div className="mt-2">
            <PaymentAttemptsTable
              payments={payments}
              isPending={paymentsPending}
              isError={paymentsError}
              errorMessage={
                paymentsQuery.isError
                  ? getApiErrorMessage(paymentsQuery.error)
                  : undefined
              }
              onRetry={() => void paymentsQuery.refetch()}
              isRetrying={paymentsQuery.isFetching}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
