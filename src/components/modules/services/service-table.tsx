"use client";

import { cn } from "cn";
import { ChevronLeft, ChevronRight, Pencil, Trash2 } from "lucide-react";
import { Badge, BadgeDot } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDuration, formatMoney } from "@/lib/format";
import type { Service } from "@/types";

const SKELETON_ROWS = ["a", "b", "c", "d", "e"] as const;

function ServiceStatusBadge({ service }: { service: Service }) {
  if (service.isDeleted) {
    return (
      <Badge variant="danger">
        <BadgeDot />
        Deleted
      </Badge>
    );
  }
  if (service.isActive) {
    return (
      <Badge variant="success">
        <BadgeDot />
        Active
      </Badge>
    );
  }
  return (
    <Badge variant="neutral">
      <BadgeDot />
      Inactive
    </Badge>
  );
}

export function ServiceTable({
  services,
  isLoading,
  isFetching,
  page,
  totalPages,
  total,
  onPageChange,
  onEdit,
  onDelete,
  onToggleActive,
  togglingId,
}: {
  services: Service[];
  isLoading: boolean;
  isFetching: boolean;
  page: number;
  totalPages: number;
  total?: number;
  onPageChange: (page: number) => void;
  onEdit: (service: Service) => void;
  onDelete: (service: Service) => void;
  onToggleActive: (service: Service) => void;
  togglingId?: string;
}) {
  return (
    <section
      aria-busy={isFetching}
      className="overflow-hidden rounded-lg border border-border bg-surface"
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Service</TableHead>
            <TableHead>Required skill</TableHead>
            <TableHead className="text-right">Base price</TableHead>
            <TableHead className="text-right">Duration</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            SKELETON_ROWS.map((row) => (
              <TableRow key={row}>
                {[
                  "name",
                  "skill",
                  "price",
                  "duration",
                  "status",
                  "actions",
                ].map((cell) => (
                  <TableCell key={cell}>
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : services.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="h-36 text-center">
                <p className="font-medium text-foreground">No services found</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try a different search or status filter, or add a new service
                  to the catalog.
                </p>
              </TableCell>
            </TableRow>
          ) : (
            services.map((service) => {
              const toggling = togglingId === service.id;
              return (
                <TableRow
                  key={service.id}
                  className={cn(
                    service.isDeleted &&
                      "bg-surface-muted/60 text-muted-foreground hover:bg-surface-muted",
                  )}
                >
                  <TableCell className="max-w-[22rem]">
                    <p
                      className={cn(
                        "truncate font-medium",
                        service.isDeleted
                          ? "text-muted-foreground line-through decoration-border-strong"
                          : "text-foreground",
                      )}
                      title={service.name}
                    >
                      {service.name}
                    </p>
                    {service.description ? (
                      <p
                        className="mt-0.5 truncate text-xs text-muted-foreground"
                        title={service.description}
                      >
                        {service.description}
                      </p>
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-foreground">
                      {service.requiredSkill}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm tabular-nums text-foreground">
                    {formatMoney(service.basePriceAmount)}
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm tabular-nums text-muted-foreground">
                    {formatDuration(service.estimatedDurationMinutes)}
                  </TableCell>
                  <TableCell>
                    <ServiceStatusBadge service={service} />
                  </TableCell>
                  <TableCell>
                    {service.isDeleted ? (
                      <p className="text-right text-xs text-muted-foreground">
                        No actions
                      </p>
                    ) : (
                      <div className="flex items-center justify-end gap-1">
                        <Switch
                          checked={service.isActive}
                          disabled={toggling}
                          onCheckedChange={(checked) => {
                            if (checked !== service.isActive) {
                              onToggleActive(service);
                            }
                          }}
                          aria-label={
                            service.isActive
                              ? `Deactivate ${service.name}`
                              : `Activate ${service.name}`
                          }
                          title={
                            service.isActive
                              ? "Deactivate service"
                              : "Activate service"
                          }
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Edit ${service.name}`}
                          title="Edit service"
                          onClick={() => onEdit(service)}
                        >
                          <Pencil aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete ${service.name}`}
                          title="Delete service"
                          onClick={() => onDelete(service)}
                          className="text-muted-foreground hover:text-signal-danger"
                        >
                          <Trash2 aria-hidden="true" />
                        </Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>

      {!isLoading ? (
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
            Page {page} of {Math.max(totalPages, 1)}
            {total !== undefined
              ? ` · ${total.toLocaleString("en-BD")} services`
              : ""}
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
