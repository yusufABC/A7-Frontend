"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { ApplicationStatusBadge } from "@/components/modules/applications/application-status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/format";
import type { TechnicianApplication } from "@/types";

export function ApplicationTable({
  applications,
  isLoading,
  isFetching,
  page,
  totalPages,
  onPageChange,
  onSelect,
}: {
  applications: TechnicianApplication[];
  isLoading: boolean;
  isFetching: boolean;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onSelect: (application: TechnicianApplication) => void;
}) {
  return (
    <section
      aria-busy={isFetching}
      className="overflow-hidden rounded-lg border border-border bg-surface"
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Applicant</TableHead>
            <TableHead>Title</TableHead>
            <TableHead className="text-right">Experience</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Submitted</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            [0, 1, 2, 3].map((row) => (
              <TableRow key={row}>
                {[0, 1, 2, 3, 4].map((cell) => (
                  <TableCell key={cell}>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : applications.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="h-32 text-center">
                <p className="font-medium text-foreground">
                  No applications found.
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Change the status or search filter to find another
                  application.
                </p>
              </TableCell>
            </TableRow>
          ) : (
            applications.map((application) => (
              <TableRow
                key={application.id}
                className="cursor-pointer"
                onClick={() => onSelect(application)}
              >
                <TableCell>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onSelect(application);
                    }}
                    className="min-h-11 text-left focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <span className="block font-medium text-foreground">
                      {application.user?.name ?? "Applicant"}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {application.user?.email ?? "Email unavailable"}
                    </span>
                  </button>
                </TableCell>
                <TableCell>{application.professionalTitle}</TableCell>
                <TableCell className="text-right font-mono tabular-nums">
                  {application.yearsOfExperience}
                </TableCell>
                <TableCell>
                  <ApplicationStatusBadge status={application.status} />
                </TableCell>
                <TableCell className="font-mono text-xs tabular-nums text-muted-foreground">
                  {formatDate(application.createdAt)}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {totalPages > 1 ? (
        <div className="flex items-center justify-between gap-3 border-t border-border px-3 py-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1 || isFetching}
          >
            <ChevronLeft aria-hidden="true" /> Previous
          </Button>
          <span className="font-mono text-xs tabular-nums text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages || isFetching}
          >
            Next <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      ) : null}
    </section>
  );
}
