"use client";

import { cn } from "cn";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ErrorState } from "@/components/common/error-state";
import { PageHeader } from "@/components/common/page-header";
import {
  RequestFilters,
  type RequestSortValue,
  resolveSort,
} from "@/components/modules/requests/request-filters";
import { RequestTable } from "@/components/modules/requests/request-table";
import { buttonVariants } from "@/components/ui/button";
import { useServiceRequests } from "@/hooks/service-request";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { getApiErrorMessage } from "@/lib/apiError";
import type { ServiceRequestStatus } from "@/types";

export function CustomerRequestList() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [status, setStatus] = useState<ServiceRequestStatus | undefined>();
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

  const changeSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const changeSort = (value: RequestSortValue) => {
    setSortValue(value);
    setPage(1);
  };

  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        title="My requests"
        description="Create a service request and follow it through review and work."
        actions={
          <Link
            href="/customer/requests/new"
            className={cn(buttonVariants({ size: "lg" }), "w-full sm:w-auto")}
          >
            <Plus aria-hidden="true" />
            Create request
          </Link>
        }
      />

      <RequestFilters
        searchValue={search}
        onSearchChange={changeSearch}
        status={status}
        onStatusChange={changeStatus}
        sortValue={sortValue}
        onSortChange={changeSort}
      />

      {query.isError ? (
        <ErrorState
          title="Can't load your requests."
          message={getApiErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
          isRetrying={query.isFetching}
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-surface">
          <RequestTable
            rows={rows}
            basePath="/customer/requests"
            showCustomer={false}
            isPending={query.isPending}
            meta={query.data?.meta}
            page={page}
            onPageChange={setPage}
            emptyTitle={
              status
                ? `No ${status.toLowerCase().replaceAll("_", " ")} requests`
                : "No requests yet"
            }
            emptyHint="Create your first service request to start the review and dispatch process."
            emptyAction={
              <Link
                href="/customer/requests/new"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                <Plus aria-hidden="true" />
                Create request
              </Link>
            }
          />
        </div>
      )}
    </section>
  );
}
