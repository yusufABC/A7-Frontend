"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { ApplicationReviewSheet } from "@/components/modules/applications/application-review-sheet";
import { ApplicationTable } from "@/components/modules/applications/application-table";
import { ErrorPanel } from "@/components/modules/public/error-panel";
import { Input } from "@/components/ui/input";
import { useTechnicianApplications } from "@/hooks/technician-application.hook";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { getApiErrorMessage } from "@/lib/apiError";
import type {
  TechnicianApplication,
  TechnicianApplicationStatus,
} from "@/types";

const tabs: { label: string; status?: TechnicianApplicationStatus }[] = [
  { label: "Pending", status: "PENDING" },
  { label: "Approved", status: "APPROVED" },
  { label: "Rejected", status: "REJECTED" },
];

export default function AdminApplicationsPage() {
  const [activeTab, setActiveTab] =
    useState<TechnicianApplicationStatus>("PENDING");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<TechnicianApplication | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const applicationsQuery = useTechnicianApplications({
    page,
    limit: 10,
    status: activeTab,
    searchTerm: debouncedSearch || undefined,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const selectApplication = (application: TechnicianApplication) => {
    setSelected(application);
    setSheetOpen(true);
  };

  const meta = applicationsQuery.data?.meta;

  return (
    <section className="flex flex-col gap-5">
      <header className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">
            Technician applications
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Review documents and decide which applicants join the field team.
          </p>
        </div>
        <div className="relative block w-full sm:w-72">
          <label htmlFor="application-search" className="sr-only">
            Search applications
          </label>
          <Search
            aria-hidden="true"
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id="application-search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search name or title"
            className="pl-9"
          />
        </div>
      </header>

      <div
        role="tablist"
        aria-label="Application status"
        className="flex gap-1 rounded-md border border-border bg-surface p-1"
      >
        {tabs.map((tab) => (
          <button
            key={tab.label}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.status}
            onClick={() => {
              if (tab.status) setActiveTab(tab.status);
              setPage(1);
            }}
            className={
              activeTab === tab.status
                ? "min-h-11 flex-1 rounded-sm bg-secondary px-3 text-sm font-medium text-secondary-foreground"
                : "min-h-11 flex-1 rounded-sm px-3 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
            }
          >
            {tab.label}
          </button>
        ))}
      </div>

      {applicationsQuery.isError ? (
        <ErrorPanel
          title="Can't load applications"
          message={getApiErrorMessage(applicationsQuery.error)}
          onRetry={() => void applicationsQuery.refetch()}
          isRetrying={applicationsQuery.isFetching}
        />
      ) : (
        <ApplicationTable
          applications={applicationsQuery.data?.data ?? []}
          isLoading={applicationsQuery.isPending}
          isFetching={applicationsQuery.isFetching}
          page={page}
          totalPages={meta?.totalPages ?? 1}
          onPageChange={setPage}
          onSelect={selectApplication}
        />
      )}

      <ApplicationReviewSheet
        application={sheetOpen ? selected : null}
        open={sheetOpen}
        onOpenChange={(open) => {
          setSheetOpen(open);
          if (!open) setSelected(null);
        }}
      />
    </section>
  );
}
