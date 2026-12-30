"use client";

import Link from "next/link";
import { InvoiceStatusBadge } from "@/components/modules/invoices/invoice-status-badge";
import { ErrorPanel } from "@/components/modules/public/error-panel";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCustomerInvoices } from "@/hooks/invoice.hook";
import { getApiErrorMessage } from "@/lib/apiError";
import { formatDate, formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

export function CustomerInvoiceList() {
  const query = useCustomerInvoices();
  const invoices = query.data ?? [];

  return (
    <section className="flex flex-col gap-5">
      <header className="border-b border-border pb-5">
        <h1 className="text-xl font-semibold text-foreground">Invoices</h1>
        <p className="mt-2 max-w-[64ch] text-sm text-muted-foreground">
          Review issued invoices and pay them with bKash.
        </p>
      </header>

      {query.isPending ? (
        <output aria-busy="true" className="block space-y-3">
          <span className="sr-only">Loading invoices</span>
          <Skeleton className="h-12 w-full rounded-lg" />
          <Skeleton className="h-64 w-full rounded-lg" />
        </output>
      ) : query.isError ? (
        <ErrorPanel
          title="Can't load your invoices."
          message={getApiErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
          isRetrying={query.isFetching}
        />
      ) : invoices.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-surface p-8 text-center">
          <p className="font-medium text-foreground">No invoices yet.</p>
          <p className="mx-auto mt-1 max-w-[56ch] text-sm text-muted-foreground">
            Invoices appear here after a technician submits the work report for
            your request.
          </p>
          <Link
            href="/customer/requests"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "mt-4 min-h-11",
            )}
          >
            View my requests
          </Link>
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <caption className="sr-only">Your invoices</caption>
              <thead className="border-b border-border bg-surface-muted text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Invoice
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Service
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Issued
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">
                    Total
                  </th>
                  <th scope="col" className="px-4 py-3">
                    <span className="sr-only">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {invoices.map((invoice) => (
                  <tr key={invoice.id} className="hover:bg-accent">
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-muted-foreground">
                      #{invoice.id.slice(0, 8)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground">
                        {invoice.serviceName}
                      </p>
                      <p className="mt-0.5 font-mono text-xs tabular-nums text-muted-foreground">
                        WO #{invoice.workOrderId.slice(0, 8)}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-muted-foreground">
                      {formatDate(invoice.issuedAt)}
                    </td>
                    <td className="px-4 py-3">
                      <InvoiceStatusBadge status={invoice.status} />
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-medium tabular-nums text-foreground">
                      {formatMoney(invoice.totalAmount)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/customer/invoices/${invoice.workOrderId}`}
                        className="inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-foreground underline-offset-4 hover:bg-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        View invoice
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
