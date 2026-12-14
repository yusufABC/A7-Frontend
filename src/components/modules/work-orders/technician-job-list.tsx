"use client";

import { CalendarDays } from "lucide-react";
import { useState } from "react";
import { ErrorPanel } from "@/components/modules/public/error-panel";
import { TechnicianJobCard } from "@/components/modules/work-orders/technician-job-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTechnicianAssignments } from "@/hooks/assignment";
import { getApiErrorMessage } from "@/lib/apiError";
import type { AssignmentStatus } from "@/types";

const assignmentStatuses: Array<{
  value: AssignmentStatus | "";
  label: string;
}> = [
  { value: "", label: "All assignments" },
  { value: "PENDING", label: "Awaiting response" },
  { value: "ACCEPTED", label: "Accepted" },
  { value: "REJECTED", label: "Rejected" },
  { value: "CANCELLED", label: "Cancelled" },
];

export function TechnicianJobList() {
  const [status, setStatus] = useState<AssignmentStatus | "">("");
  const [page, setPage] = useState(1);
  const query = useTechnicianAssignments({
    page,
    limit: 10,
    status: status || undefined,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  if (query.isPending) {
    return (
      <output className="block space-y-4" aria-busy="true">
        <span className="sr-only">Loading jobs</span>
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-40 w-full rounded-lg" />
        <Skeleton className="h-40 w-full rounded-lg" />
      </output>
    );
  }

  if (query.isError && !query.data) {
    return (
      <ErrorPanel
        title="Can't load your jobs."
        message={getApiErrorMessage(query.error)}
        onRetry={() => void query.refetch()}
        isRetrying={query.isFetching}
      />
    );
  }

  const assignments = query.data?.items ?? [];
  const meta = query.data?.meta;

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">My jobs</h1>
          <p className="mt-1 max-w-[68ch] text-sm leading-6 text-muted-foreground">
            Review your assigned visits and move accepted work through its
            lifecycle.
          </p>
        </div>
        <div className="w-full sm:w-56">
          <label
            htmlFor="assignment-status"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Filter assignments
          </label>
          <select
            id="assignment-status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as AssignmentStatus | "");
              setPage(1);
            }}
            className="h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {assignmentStatuses.map((item) => (
              <option key={item.value || "all"} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </header>

      {query.isError ? (
        <output className="block rounded-md border border-signal-warning bg-surface p-3 text-sm text-foreground">
          Showing saved results. Refresh failed:{" "}
          {getApiErrorMessage(query.error)}
        </output>
      ) : null}

      {assignments.length ? (
        <div className="space-y-3">
          {assignments.map((assignment) => (
            <TechnicianJobCard key={assignment.id} assignment={assignment} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-border-strong bg-surface p-8 text-center">
          <CalendarDays
            aria-hidden="true"
            className="mx-auto size-6 text-muted-foreground"
          />
          <h2 className="mt-3 text-md font-semibold text-foreground">
            No jobs found
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            New assignments will appear here when a manager schedules work for
            you.
          </p>
        </div>
      )}

      {meta && meta.totalPages > 1 ? (
        <nav
          className="flex flex-wrap items-center justify-between gap-3"
          aria-label="Job pages"
        >
          <p className="text-sm text-muted-foreground">
            Page{" "}
            <span className="font-mono tabular-nums text-foreground">
              {meta.page}
            </span>{" "}
            of{" "}
            <span className="font-mono tabular-nums text-foreground">
              {meta.totalPages}
            </span>{" "}
            · {meta.total} jobs
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={page <= 1 || query.isFetching}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              disabled={page >= meta.totalPages || query.isFetching}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </Button>
          </div>
        </nav>
      ) : null}
    </div>
  );
}
