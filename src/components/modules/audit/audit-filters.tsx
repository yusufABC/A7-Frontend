"use client";

import { CircleAlert } from "lucide-react";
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
import { AUDIT_ACTION_LABELS, AUDIT_ACTIONS, type AuditAction } from "@/types";

const ALL = "ALL";

const ACTION_ITEMS = [
  { value: ALL, label: "All actions" },
  ...AUDIT_ACTIONS.map((action) => ({
    value: action,
    label: AUDIT_ACTION_LABELS[action],
  })),
];

export function AuditFilters({
  action,
  onActionChange,
  entityType,
  onEntityTypeChange,
  userId,
  onUserIdChange,
  fromDate,
  onFromDateChange,
  toDate,
  onToDateChange,
  dateError,
  onClear,
}: {
  action: AuditAction | undefined;
  onActionChange: (action: AuditAction | undefined) => void;
  entityType: string;
  onEntityTypeChange: (value: string) => void;
  userId: string;
  onUserIdChange: (value: string) => void;
  fromDate: string;
  onFromDateChange: (value: string) => void;
  toDate: string;
  onToDateChange: (value: string) => void;
  dateError?: string;
  onClear: () => void;
}) {
  const hasFilters =
    action !== undefined ||
    entityType !== "" ||
    userId !== "" ||
    fromDate !== "" ||
    toDate !== "";

  return (
    <div className="rounded-lg border border-border bg-surface p-3 sm:p-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_minmax(0,1fr)_150px_150px_auto] xl:items-end">
        <div className="flex flex-col gap-2">
          <Label htmlFor="audit-action-filter">Action</Label>
          <Select
            items={ACTION_ITEMS}
            value={action ?? ALL}
            onValueChange={(value) =>
              onActionChange(
                !value || value === ALL ? undefined : (value as AuditAction),
              )
            }
          >
            <SelectTrigger id="audit-action-filter" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ACTION_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="audit-entity-filter">Entity type</Label>
          <Input
            id="audit-entity-filter"
            value={entityType}
            onChange={(event) => onEntityTypeChange(event.target.value)}
            placeholder="e.g. WorkOrder"
            autoComplete="off"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="audit-user-filter">User ID</Label>
          <Input
            id="audit-user-filter"
            value={userId}
            onChange={(event) => onUserIdChange(event.target.value)}
            placeholder="Filter by actor ID"
            autoComplete="off"
            className="font-mono text-sm"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="audit-from-filter">From</Label>
          <Input
            id="audit-from-filter"
            type="date"
            value={fromDate}
            max={toDate || undefined}
            aria-invalid={dateError ? true : undefined}
            aria-describedby={dateError ? "audit-date-error" : undefined}
            onChange={(event) => onFromDateChange(event.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="audit-to-filter">To</Label>
          <Input
            id="audit-to-filter"
            type="date"
            value={toDate}
            min={fromDate || undefined}
            aria-invalid={dateError ? true : undefined}
            aria-describedby={dateError ? "audit-date-error" : undefined}
            onChange={(event) => onToDateChange(event.target.value)}
          />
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

      {dateError ? (
        <p
          id="audit-date-error"
          role="alert"
          className="mt-3 flex items-start gap-1.5 text-sm font-medium text-signal-danger"
        >
          <CircleAlert
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0"
          />
          {dateError}
        </p>
      ) : null}
    </div>
  );
}
