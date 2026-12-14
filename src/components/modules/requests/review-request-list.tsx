"use client";

import { useState } from "react";
import { ErrorPanel } from "@/components/modules/public/error-panel";
import {
  RequestFilters,
  type RequestSortValue,
  resolveSort,
} from "@/components/modules/requests/request-filters";
import { RequestTable } from "@/components/modules/requests/request-table";
import { useServiceRequests } from "@/hooks/service-request";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { getApiErrorMessage } from "@/lib/apiError";
import type { ServiceRequestStatus } from "@/types";

export function ReviewRequestList({
  basePath,
}: {
  basePath: "/manager/requests" | "/admin/requests";
}) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [status, setStatus] = useState<ServiceRequestStatus | undefined>(
    "PENDING_REVIEW",
  );
  const [sortValue, setSortValue] =
    useState<RequestSortValue>("createdAt:desc");
  const [page, setPage] = useState(1);
  const sort = resolveSort(sortValue);

  const query = useServiceRequests({
    page,
    limit: 10,
    searchTerm: debouncedSearch || undefined,
    status,
    ...sort,
  });

  const rows = query.data?.items ?? [];

  const changeStatus = (value: ServiceRequestStatus | undefined) => {
    setStatus(value);
    setPage(1);
  };

  return (
    <section className="flex flex-col gap-5">
      <header className="border-b border-border pb-5">
        <h1 className="text-xl text-foreground">Request review</h1>
        <p className="mt-2 max-w-[62ch] text-sm text-muted-foreground">
          Review customer scope, approve work into a work order, or decline with
          a reason.
        </p>
      </header>

      <RequestFilters
        searchValue={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        status={status}
        onStatusChange={changeStatus}
        sortValue={sortValue}
        onSortChange={(value) => {
          setSortValue(value);
          setPage(1);
        }}
      />

      {query.isError ? (
        <ErrorPanel
          title="Can't load the review queue."
          message={getApiErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
          isRetrying={query.isFetching}
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-surface">
          <RequestTable
            rows={rows}
            basePath={basePath}
            showCustomer
            isPending={query.isPending}
            meta={query.data?.meta}
            page={page}
            onPageChange={setPage}
            emptyTitle={
              status === "PENDING_REVIEW"
                ? "No pending requests"
                : "No requests match this view"
            }
            emptyHint="Requests will appear here as customers submit new service work."
          />
        </div>
      )}
    </section>
  );
}
