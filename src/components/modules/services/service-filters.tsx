"use client";

import { Search, X } from "lucide-react";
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
import type { ServiceActiveFilter } from "@/types";

const ALL = "ALL";
export const DEFAULT_SERVICE_SORT = "createdAt:desc";

const ACTIVE_ITEMS = [
  { value: ALL, label: "All statuses" },
  { value: "true" satisfies ServiceActiveFilter, label: "Active" },
  { value: "false" satisfies ServiceActiveFilter, label: "Inactive" },
];

const SORT_ITEMS = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "createdAt:asc", label: "Oldest first" },
  { value: "name:asc", label: "Name A to Z" },
  { value: "name:desc", label: "Name Z to A" },
  { value: "basePriceAmount:desc", label: "Price high to low" },
  { value: "basePriceAmount:asc", label: "Price low to high" },
  { value: "estimatedDurationMinutes:asc", label: "Duration short to long" },
  { value: "estimatedDurationMinutes:desc", label: "Duration long to short" },
];

export function ServiceFilters({
  searchValue,
  onSearchChange,
  activeFilter,
  onActiveFilterChange,
  sortValue,
  onSortChange,
  onClear,
}: {
  searchValue: string;
  onSearchChange: (value: string) => void;
  activeFilter: ServiceActiveFilter | undefined;
  onActiveFilterChange: (value: ServiceActiveFilter | undefined) => void;
  sortValue: string;
  onSortChange: (value: string) => void;
  onClear: () => void;
}) {
  const hasFilters =
    searchValue !== "" ||
    activeFilter !== undefined ||
    sortValue !== DEFAULT_SERVICE_SORT;

  return (
    <div className="rounded-lg border border-border bg-surface p-3 sm:p-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_170px_220px_auto] xl:items-end">
        <div className="flex flex-col gap-2 sm:col-span-2 xl:col-span-1">
          <Label htmlFor="service-search">Search services</Label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="service-search"
              type="search"
              value={searchValue}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search name, description, or skill"
              className="pr-10 pl-9"
            />
            {searchValue ? (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-1 flex size-8 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="service-active-filter">Status</Label>
          <Select
            items={ACTIVE_ITEMS}
            value={activeFilter ?? ALL}
            onValueChange={(value) =>
              onActiveFilterChange(
                !value || value === ALL
                  ? undefined
                  : (value as ServiceActiveFilter),
              )
            }
          >
            <SelectTrigger id="service-active-filter" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ACTIVE_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="service-sort">Sort</Label>
          <Select
            items={SORT_ITEMS}
            value={sortValue}
            onValueChange={(value) => {
              if (value) onSortChange(value);
            }}
          >
            <SelectTrigger id="service-sort" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORT_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {hasFilters ? (
          <Button
            type="button"
            variant="ghost"
            onClick={onClear}
            className="min-h-11 xl:justify-self-end"
          >
            Clear filters
          </Button>
        ) : (
          <span aria-hidden="true" className="hidden xl:block" />
        )}
      </div>
    </div>
  );
}
