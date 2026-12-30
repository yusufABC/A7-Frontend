"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getInvoiceByWorkOrderId, getInvoices } from "@/api/invoice.api";
import { getServiceRequests } from "@/api/service-request.api";
import { queryKeys } from "@/hooks/query-keys";
import { getApiStatusCode } from "@/lib/apiError";
import type { CustomerInvoiceListItem, InvoiceListParams } from "@/types";

function invoiceRetry(failureCount: number, error: Error) {
  const status = getApiStatusCode(error);
  if (status && status < 500) return false;
  return failureCount < 1;
}

export function useInvoices(params: InvoiceListParams = {}) {
  return useQuery({
    queryKey: queryKeys.invoices.list(params as Record<string, unknown>),
    queryFn: () => getInvoices(params),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
    retry: invoiceRetry,
  });
}

export function useInvoice(workOrderId: string) {
  return useQuery({
    queryKey: queryKeys.invoices.detail(workOrderId),
    queryFn: () => getInvoiceByWorkOrderId(workOrderId),
    enabled: Boolean(workOrderId),
    staleTime: 15_000,
    retry: invoiceRetry,
  });
}

async function getCustomerServiceRequests() {
  const firstPage = await getServiceRequests({
    page: 1,
    limit: 100,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const totalPages = firstPage.meta?.totalPages ?? 1;
  if (totalPages <= 1) return firstPage.items;

  const remainingPages = Array.from(
    { length: totalPages - 1 },
    (_, index) => index + 2,
  );
  const rest = await Promise.all(
    remainingPages.map((page) =>
      getServiceRequests({
        page,
        limit: 100,
        sortBy: "createdAt",
        sortOrder: "desc",
      }),
    ),
  );

  return [...firstPage.items, ...rest.flatMap((result) => result.items)];
}

/**
 * The backend has no customer invoice-list endpoint, so this composes the
 * customer's own requests with the invoice for each completed work order.
 */
export function useCustomerInvoices() {
  return useQuery<CustomerInvoiceListItem[]>({
    queryKey: queryKeys.invoices.list({ scope: "customer" }),
    queryFn: async () => {
      const requests = await getCustomerServiceRequests();
      const eligible = requests.flatMap((request) => {
        if (!request.workOrder) return [];
        const { id, status } = request.workOrder;
        if (status !== "WORK_COMPLETED" && status !== "COMPLETED") return [];
        return [{ workOrderId: id, serviceName: request.serviceNameSnapshot }];
      });

      const invoices = await Promise.all(
        eligible.map(async ({ workOrderId, serviceName }) => {
          try {
            const invoice = await getInvoiceByWorkOrderId(workOrderId);
            return { ...invoice, serviceName };
          } catch (error) {
            if (getApiStatusCode(error) === 404) return null;
            throw error;
          }
        }),
      );

      return invoices
        .filter(
          (invoice): invoice is CustomerInvoiceListItem => invoice !== null,
        )
        .sort(
          (a, b) =>
            new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime(),
        );
    },
    staleTime: 15_000,
    retry: invoiceRetry,
  });
}
