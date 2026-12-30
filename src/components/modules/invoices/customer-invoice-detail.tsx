"use client";

import { ArrowLeft, CircleAlert } from "lucide-react";
import Link from "next/link";
import { InvoiceCard } from "@/components/modules/invoices/invoice-card";
import { ErrorPanel } from "@/components/modules/public/error-panel";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useInvoice } from "@/hooks/invoice.hook";
import { getApiErrorMessage, getApiStatusCode } from "@/lib/apiError";
import { cn } from "@/lib/utils";

function InvoiceDetailShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-5">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link
          href="/customer/invoices"
          className="inline-flex min-h-9 items-center gap-1 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Invoices
        </Link>
      </nav>
      {children}
    </div>
  );
}

function InvoiceProblem({
  title,
  message,
  showRequestsLink = false,
}: {
  title: string;
  message: string;
  showRequestsLink?: boolean;
}) {
  return (
    <InvoiceDetailShell>
      <div className="rounded-lg border border-border bg-surface p-5">
        <p className="flex items-start gap-2 text-sm font-semibold text-foreground">
          <CircleAlert
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-signal-danger"
          />
          {title}
        </p>
        <p className="mt-2 max-w-[64ch] text-sm leading-6 text-muted-foreground">
          {message}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/customer/invoices"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "min-h-11",
            )}
          >
            Back to invoices
          </Link>
          {showRequestsLink ? (
            <Link
              href="/customer/requests"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "min-h-11",
              )}
            >
              View my requests
            </Link>
          ) : null}
        </div>
      </div>
    </InvoiceDetailShell>
  );
}

export function CustomerInvoiceDetail({
  workOrderId,
}: {
  workOrderId: string;
}) {
  const query = useInvoice(workOrderId);
  const statusCode = query.isError ? getApiStatusCode(query.error) : undefined;
  const errorMessage = query.isError ? getApiErrorMessage(query.error) : "";
  const invoiceNotIssued =
    statusCode === 404 && /invoice not found/i.test(errorMessage);

  if (query.isPending) {
    return (
      <InvoiceDetailShell>
        <output aria-busy="true" className="block space-y-4">
          <span className="sr-only">Loading invoice</span>
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-80 w-full rounded-lg" />
        </output>
      </InvoiceDetailShell>
    );
  }

  if (statusCode === 403) {
    return (
      <InvoiceProblem
        title="You can't view this invoice."
        message="This invoice isn't available to your account."
      />
    );
  }

  if (invoiceNotIssued) {
    return (
      <InvoiceProblem
        title="Invoice not issued yet."
        message="The invoice is issued after the technician submits the work report. Check back after the work is marked complete."
        showRequestsLink
      />
    );
  }

  if (statusCode === 404) {
    return (
      <InvoiceProblem
        title="Invoice not found."
        message="This invoice may have been removed or the link is incomplete."
      />
    );
  }

  if (query.isError) {
    return (
      <InvoiceDetailShell>
        <ErrorPanel
          title="Can't load this invoice."
          message={errorMessage}
          onRetry={() => void query.refetch()}
          isRetrying={query.isFetching}
        />
      </InvoiceDetailShell>
    );
  }

  const invoice = query.data;
  if (!invoice) {
    return (
      <InvoiceProblem
        title="Invoice not found."
        message="This invoice may have been removed or the link is incomplete."
      />
    );
  }

  return (
    <InvoiceDetailShell>
      <header className="flex flex-col gap-2 border-b border-border pb-5">
        <h1 className="text-xl font-semibold text-foreground">Invoice</h1>
        <p className="max-w-[68ch] text-sm text-muted-foreground">
          Review the line items and pay the full invoice amount with bKash.
        </p>
      </header>

      <section className="rounded-lg border border-border bg-surface p-4 sm:p-5">
        <InvoiceCard invoice={invoice} viewerRole="CUSTOMER" />
      </section>

      <div>
        <Link
          href="/customer/invoices"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "min-h-11",
          )}
        >
          <ArrowLeft aria-hidden="true" />
          Back to invoices
        </Link>
      </div>
    </InvoiceDetailShell>
  );
}
