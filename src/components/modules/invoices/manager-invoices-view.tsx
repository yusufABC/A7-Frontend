"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  INVOICE_STATUS_LABELS,
  InvoiceStatusBadge,
  PaymentStatusBadge,
} from "@/components/modules/invoices/invoice-status-badge";
import { ErrorPanel } from "@/components/modules/public/error-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useInvoices } from "@/hooks/invoice.hook";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { getApiErrorMessage } from "@/lib/apiError";
import { formatDate, formatDateTime, formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import type {
  InvoiceListItem,
  InvoiceSortField,
  InvoiceSortOrder,
  InvoiceStatus,
  Payment,
} from "@/types";

type InvoiceSortValue =
  | "issuedAt:desc"
  | "issuedAt:asc"
  | "totalAmount:desc"
  | "totalAmount:asc";

const SORT_OPTIONS: Array<{
  value: InvoiceSortValue;
  label: string;
  sortBy: InvoiceSortField;
  sortOrder: InvoiceSortOrder;
}> = [
  {
    value: "issuedAt:desc",
    label: "Newest issued",
    sortBy: "issuedAt",
    sortOrder: "desc",
  },
  {
    value: "issuedAt:asc",
    label: "Oldest issued",
    sortBy: "issuedAt",
    sortOrder: "asc",
  },
  {
    value: "totalAmount:desc",
    label: "Highest total",
    sortBy: "totalAmount",
    sortOrder: "desc",
  },
  {
    value: "totalAmount:asc",
    label: "Lowest total",
    sortBy: "totalAmount",
    sortOrder: "asc",
  },
];

const STATUS_FILTERS: Array<{ value: InvoiceStatus | "ALL"; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "UNPAID", label: INVOICE_STATUS_LABELS.UNPAID },
  { value: "PAID", label: INVOICE_STATUS_LABELS.PAID },
];

function resolveSort(value: InvoiceSortValue) {
  const option =
    SORT_OPTIONS.find((item) => item.value === value) ?? SORT_OPTIONS[0];
  return { sortBy: option.sortBy, sortOrder: option.sortOrder };
}

function latestPayment(payments: Payment[]): Payment | undefined {
  return [...payments].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )[0];
}

function matchesSearch(invoice: InvoiceListItem, term: string): boolean {
  if (!term) return true;
  const haystack = [
    invoice.id,
    invoice.workOrderId,
    invoice.workOrder.id,
    invoice.workOrder.serviceRequest.serviceNameSnapshot,
    invoice.workOrder.serviceRequest.customer.name,
    invoice.workOrder.serviceRequest.customer.email,
    ...invoice.payments.map((payment) => payment.bkashTrxId ?? ""),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return haystack.includes(term);
}

export function ManagerInvoicesView({ basePath }: { basePath: string }) {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<InvoiceStatus | "ALL">("ALL");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [sortValue, setSortValue] = useState<InvoiceSortValue>("issuedAt:desc");
  const sort = resolveSort(sortValue);

  const query = useInvoices({
    page,
    limit: 10,
    sortBy: sort.sortBy,
    sortOrder: sort.sortOrder,
  });

  const items = query.data?.items ?? [];
  const meta = query.data?.meta;
  const totalPages = meta?.totalPages ?? 1;
  const searchTerm = debouncedSearch.trim().toLowerCase();
  const filtersActive = status !== "ALL" || searchTerm.length > 0;

  const visibleItems = items.filter((invoice) => {
    const statusMatches = status === "ALL" || invoice.status === status;
    return statusMatches && matchesSearch(invoice, searchTerm);
  });

  const clearFilters = () => {
    setStatus("ALL");
    setSearch("");
  };

  const changeSort = (value: InvoiceSortValue) => {
    setSortValue(value);
    setPage(1);
  };

  return (
    <div className="space-y-4">
      <header className="border-b border-border pb-4">
        <h1 className="text-xl font-semibold text-foreground">Invoices</h1>
        <p className="mt-1 max-w-[68ch] text-sm text-muted-foreground">
          Track issued invoices and bKash payments across work orders.
        </p>
      </header>

      {query.isPending ? (
        <output aria-busy="true" className="block space-y-3">
          <span className="sr-only">Loading invoices</span>
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-64 w-full rounded-lg" />
        </output>
      ) : query.isError ? (
        <ErrorPanel
          title="Can't load invoices."
          message={getApiErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
          isRetrying={query.isFetching}
        />
      ) : (
        <>
          <div className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-3 sm:p-4">
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
              <div className="flex flex-col gap-2">
                <Label htmlFor="invoice-search">Search invoices</Label>
                <div className="relative">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    id="invoice-search"
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Customer, service, invoice, or transaction ID"
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="invoice-sort">Sort by</Label>
                <Select
                  items={SORT_OPTIONS.map(({ value, label }) => ({
                    value,
                    label,
                  }))}
                  value={sortValue}
                  onValueChange={(value) =>
                    changeSort(value as InvoiceSortValue)
                  }
                >
                  <SelectTrigger id="invoice-sort" className="w-full sm:w-56">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SORT_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <fieldset className="min-w-0">
              <legend className="mb-2 text-sm font-medium">Status</legend>
              <div className="flex flex-wrap gap-2">
                {STATUS_FILTERS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={status === option.value}
                    onClick={() => setStatus(option.value)}
                    className={cn(
                      "inline-flex h-9 items-center rounded-full border px-3 text-sm font-medium transition-colors max-sm:h-11",
                      status === option.value
                        ? "border-secondary bg-secondary text-secondary-foreground"
                        : "border-border bg-surface text-foreground hover:bg-accent",
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">
                Filters and search apply to this page.
              </p>
              {filtersActive ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="min-h-11 sm:min-h-9"
                  onClick={clearFilters}
                >
                  Clear filters
                </Button>
              ) : null}
            </div>
          </div>

          {query.isFetching ? (
            <output
              aria-live="polite"
              className="text-sm text-muted-foreground"
            >
              Updating invoices…
            </output>
          ) : null}

          {visibleItems.length ? (
            <div className="rounded-lg border border-border bg-surface">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[920px] text-left text-sm">
                  <caption className="sr-only">Issued invoices</caption>
                  <thead className="border-b border-border bg-surface-muted text-xs text-muted-foreground">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-medium">
                        Invoice
                      </th>
                      <th scope="col" className="px-4 py-3 font-medium">
                        Customer
                      </th>
                      <th scope="col" className="px-4 py-3 font-medium">
                        Service
                      </th>
                      <th scope="col" className="px-4 py-3 font-medium">
                        Status
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3 text-right font-medium"
                      >
                        Total
                      </th>
                      <th scope="col" className="px-4 py-3 font-medium">
                        Latest payment
                      </th>
                      <th scope="col" className="px-4 py-3">
                        <span className="sr-only">Open</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {visibleItems.map((invoice) => {
                      const latest = latestPayment(invoice.payments);
                      return (
                        <tr key={invoice.id} className="hover:bg-accent">
                          <td className="px-4 py-3">
                            <p className="font-mono text-xs tabular-nums text-foreground">
                              #{invoice.id.slice(0, 8)}
                            </p>
                            <p className="mt-0.5 font-mono text-xs tabular-nums text-muted-foreground">
                              {formatDate(invoice.issuedAt)}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-medium text-foreground">
                              {invoice.workOrder.serviceRequest.customer.name}
                            </p>
                            <p className="mt-0.5 break-words text-xs text-muted-foreground">
                              {invoice.workOrder.serviceRequest.customer.email}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-medium text-foreground">
                              {
                                invoice.workOrder.serviceRequest
                                  .serviceNameSnapshot
                              }
                            </p>
                            <p className="mt-0.5 font-mono text-xs tabular-nums text-muted-foreground">
                              WO #{invoice.workOrder.id.slice(0, 8)}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <InvoiceStatusBadge status={invoice.status} />
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-medium tabular-nums text-foreground">
                            {formatMoney(invoice.totalAmount)}
                          </td>
                          <td className="px-4 py-3">
                            {latest ? (
                              <>
                                <PaymentStatusBadge status={latest.status} />
                                {latest.bkashTrxId ? (
                                  <p className="mt-1 font-mono text-xs tabular-nums text-muted-foreground">
                                    {latest.bkashTrxId}
                                  </p>
                                ) : (
                                  <p className="mt-1 font-mono text-xs tabular-nums text-muted-foreground">
                                    {formatDateTime(latest.createdAt)}
                                  </p>
                                )}
                              </>
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                No attempts
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Link
                              href={`${basePath}/${invoice.workOrder.id}`}
                              className="inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-foreground underline-offset-4 hover:bg-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                            >
                              View work order
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-border bg-surface p-8 text-center">
              <p className="font-medium text-foreground">
                {filtersActive
                  ? "No invoices match these filters on this page."
                  : "No invoices issued yet."}
              </p>
              <p className="mx-auto mt-1 max-w-[56ch] text-sm text-muted-foreground">
                {filtersActive
                  ? "Try another status or search, or check a different page."
                  : "Invoices appear after technicians submit work reports."}
              </p>
              {filtersActive ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-4 min-h-11"
                  onClick={clearFilters}
                >
                  Clear filters
                </Button>
              ) : null}
            </div>
          )}

          <nav
            aria-label="Invoice pages"
            className="flex flex-wrap items-center justify-between gap-3"
          >
            <p className="text-sm text-muted-foreground">
              Showing {visibleItems.length} of {items.length} on this page ·
              Page {page} of {Math.max(1, totalPages)}
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || query.isFetching}
                className="min-h-11"
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={page >= totalPages || query.isFetching}
                className="min-h-11"
              >
                Next
              </Button>
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
