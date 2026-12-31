"use client";

import { CalendarDays } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { PageHeader } from "@/components/common/page-header";
import { AssignmentCard } from "@/components/modules/assignments/assignment-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTechnicianAssignments } from "@/hooks/assignment";
import { getApiErrorMessage } from "@/lib/apiError";
import type { TechnicianJobAssignment } from "@/types";

const terminalWorkOrderStatuses = new Set([
  "COMPLETED",
  "CLOSED_NO_WORK",
  "CANCELLED",
]);

function groupAssignments(assignments: TechnicianJobAssignment[]) {
  const pending = assignments.filter((item) => item.status === "PENDING");
  const finished = assignments.filter(
    (item) =>
      item.status === "REJECTED" ||
      item.status === "CANCELLED" ||
      terminalWorkOrderStatuses.has(item.workOrder.status),
  );
  const scheduled = assignments.filter(
    (item) =>
      item.status === "ACCEPTED" &&
      !terminalWorkOrderStatuses.has(item.workOrder.status),
  );

  return [
    { title: "Pending response", items: pending },
    { title: "Accepted and scheduled", items: scheduled },
    { title: "Finished or closed", items: finished },
  ].filter((group) => group.items.length > 0);
}

export function AssignmentList() {
  const [page, setPage] = useState(1);
  const query = useTechnicianAssignments({
    page,
    limit: 20,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  if (query.isPending) {
    return (
      <output className="block space-y-4" aria-busy="true">
        <span className="sr-only">Loading assignments</span>
        <Skeleton className="h-12 w-56" />
        <Skeleton className="h-40 w-full rounded-lg" />
        <Skeleton className="h-40 w-full rounded-lg" />
      </output>
    );
  }

  if (query.isError && !query.data) {
    return (
      <ErrorState
        title="Can't load your assignments."
        message={getApiErrorMessage(query.error)}
        onRetry={() => void query.refetch()}
        isRetrying={query.isFetching}
      />
    );
  }

  const assignments = query.data?.items ?? [];
  const groups = groupAssignments(assignments);
  const meta = query.data?.meta;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Assignments"
        description="Review scheduled visits, respond to pending work, and open the linked work order."
      />

      {query.isError ? (
        <output className="block rounded-md border border-signal-warning bg-surface p-3 text-sm text-foreground">
          Showing saved assignments. Refresh failed:{" "}
          {getApiErrorMessage(query.error)}
        </output>
      ) : null}

      {groups.length ? (
        <div className="space-y-6">
          {groups.map((group) => (
            <section
              key={group.title}
              aria-labelledby={`assignment-group-${group.title}`}
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2
                  id={`assignment-group-${group.title}`}
                  className="text-md font-semibold text-foreground"
                >
                  {group.title}
                </h2>
                <span className="font-mono text-xs tabular-nums text-muted-foreground">
                  {group.items.length}
                </span>
              </div>
              <div className="space-y-3">
                {group.items.map((assignment) => (
                  <AssignmentCard key={assignment.id} assignment={assignment} />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={CalendarDays}
          title="No assignments yet"
          description="New work appears here when a manager assigns a visit to you."
        />
      )}

      {meta && meta.totalPages > 1 ? (
        <nav
          className="flex flex-wrap items-center justify-between gap-3"
          aria-label="Assignment pages"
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
            · {meta.total} assignments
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
