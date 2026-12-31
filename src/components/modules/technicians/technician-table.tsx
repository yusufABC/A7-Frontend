"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
import type { AdminTechnicianListItem } from "@/types";

export function TechnicianTable({
  technicians,
  isLoading,
  isFetching,
  page,
  totalPages,
  onPageChange,
  onSelect,
}: {
  technicians: AdminTechnicianListItem[];
  isLoading: boolean;
  isFetching: boolean;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onSelect: (technician: AdminTechnicianListItem) => void;
}) {
  return (
    <section
      aria-busy={isFetching}
      className="overflow-hidden rounded-lg border border-border bg-surface"
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Technician</TableHead>
            <TableHead>Professional title</TableHead>
            <TableHead className="text-right">Experience</TableHead>
            <TableHead>Rating</TableHead>
            <TableHead>Status</TableHead>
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
          ) : technicians.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="h-32 text-center">
                <p className="font-medium text-foreground">
                  No technicians found.
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Change the search to find another technician.
                </p>
              </TableCell>
            </TableRow>
          ) : (
            technicians.map((technician) => (
              <TableRow
                key={technician.id}
                className="cursor-pointer"
                onClick={() => onSelect(technician)}
              >
                <TableCell>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onSelect(technician);
                    }}
                    className="min-h-11 text-left focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <span className="block font-medium text-foreground">
                      {technician.user.name}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {technician.user.email}
                    </span>
                  </button>
                </TableCell>
                <TableCell>{technician.professionalTitle}</TableCell>
                <TableCell className="text-right font-mono tabular-nums">
                  {technician.yearsOfExperience}
                </TableCell>
                <TableCell className="font-mono text-sm tabular-nums">
                  {technician.averageRating === null
                    ? "No ratings yet"
                    : technician.averageRating.toFixed(1)}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      technician.user.status === "ACTIVE"
                        ? "success"
                        : technician.user.status === "SUSPENDED"
                          ? "warning"
                          : "danger"
                    }
                  >
                    {technician.user.status[0] +
                      technician.user.status.slice(1).toLowerCase()}
                  </Badge>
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
