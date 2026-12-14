"use client";

import { cn } from "cn";
import { Search, X } from "lucide-react";
import {
  SERVICE_REQUEST_STATUS_LABELS,
  SERVICE_REQUEST_STATUSES,
} from "@/components/modules/requests/request-status-badge";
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
import type {
  ServiceRequestSortField,
  ServiceRequestStatus,
  SortOrder,
} from "@/types";

export type RequestSortValue =
  | "createdAt:desc"
  | "createdAt:asc"
  | "preferredDateTime:asc"
  | "status:asc";

interface SortOption {
  value: RequestSortValue;
  label: string;
  sortBy: ServiceRequestSortField;
  sortOrder: SortOrder;
}

export const REQUEST_SORT_OPTIONS: SortOption[] = [
  {
    value: "createdAt:desc",
    label: "Newest first",
    sortBy: "createdAt",
    sortOrder: "desc",
  },
  {
    value: "createdAt:asc",
    label: "Oldest first",
    sortBy: "createdAt",
    sortOrder: "asc",
  },
  {
    value: "preferredDateTime:asc",
    label: "Preferred date, soonest",
    sortBy: "preferredDateTime",
    sortOrder: "asc",
  },
  {
    value: "status:asc",
    label: "Status",
    sortBy: "status",
    sortOrder: "asc",
  },
];

export function resolveSort(value: RequestSortValue): {
  sortBy: ServiceRequestSortField;
  sortOrder: SortOrder;
} {
  const option =
    REQUEST_SORT_OPTIONS.find((item) => item.value === value) ??
    REQUEST_SORT_OPTIONS[0];

  return { sortBy: option.sortBy, sortOrder: option.sortOrder };
}

interface RequestFiltersProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  status: ServiceRequestStatus | undefined;
  onStatusChange: (status: ServiceRequestStatus | undefined) => void;
  sortValue: RequestSortValue;
  onSortChange: (value: RequestSortValue) => void;
}

/**
 * One band for the three ways an operator narrows the queue: free text,
 * status, and order. Chips make status a single tap; the select holds the
 * ordering that rarely changes.
 */
export function RequestFilters({
  searchValue,
  onSearchChange,
  status,
  onStatusChange,
  sortValue,
  onSortChange,
}: RequestFiltersProps) {
  return (
    <div className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-3 sm:p-4">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div className="flex flex-col gap-2">
          <Label htmlFor="request-search">Search requests</Label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="request-search"
              type="search"
              value={searchValue}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Service, description, or customer"
              className="pr-10 pl-9"
            />
            {searchValue ? (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-1 flex size-8 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="request-sort">Sort by</Label>
          <Select
            items={REQUEST_SORT_OPTIONS.map(({ value, label }) => ({
              value,
              label,
            }))}
            value={sortValue}
            onValueChange={(value) => onSortChange(value as RequestSortValue)}
          >
            <SelectTrigger id="request-sort" className="w-full sm:w-56">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {REQUEST_SORT_OPTIONS.map((option) => (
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
          <button
            type="button"
            aria-pressed={status === undefined}
            onClick={() => onStatusChange(undefined)}
            className={cn(
              "inline-flex h-9 items-center rounded-full border px-3 text-sm font-medium transition-colors max-sm:h-11",
              status === undefined
                ? "border-secondary bg-secondary text-secondary-foreground"
                : "border-border bg-surface text-foreground hover:bg-accent",
            )}
          >
            All
          </button>
          {SERVICE_REQUEST_STATUSES.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={status === item}
              onClick={() => onStatusChange(status === item ? undefined : item)}
              className={cn(
                "inline-flex h-9 items-center rounded-full border px-3 text-sm font-medium transition-colors max-sm:h-11",
                status === item
                  ? "border-secondary bg-secondary text-secondary-foreground"
                  : "border-border bg-surface text-foreground hover:bg-accent",
              )}
            >
              {SERVICE_REQUEST_STATUS_LABELS[item]}
            </button>
          ))}
        </div>
      </fieldset>

      {status !== undefined || searchValue ? (
        <div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              onStatusChange(undefined);
              onSearchChange("");
            }}
          >
            Clear filters
          </Button>
        </div>
      ) : null}
    </div>
  );
}
