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
import {
  ROLE_LABELS,
  ROLES,
  type Role,
  USER_STATUS_LABELS,
  type UserStatus,
} from "@/types";

const ALL = "ALL";

const ROLE_ITEMS = [
  { value: ALL, label: "All roles" },
  ...ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role] })),
];

/**
 * The backend list excludes soft-deleted accounts, so DELETED is not offered
 * as a status filter: it would always return an empty page.
 */
const STATUS_ITEMS = [
  { value: ALL, label: "All statuses" },
  {
    value: "ACTIVE" satisfies UserStatus,
    label: USER_STATUS_LABELS.ACTIVE,
  },
  {
    value: "SUSPENDED" satisfies UserStatus,
    label: USER_STATUS_LABELS.SUSPENDED,
  },
];

export function UserFilters({
  searchValue,
  onSearchChange,
  role,
  onRoleChange,
  status,
  onStatusChange,
  onClear,
}: {
  searchValue: string;
  onSearchChange: (value: string) => void;
  role: Role | undefined;
  onRoleChange: (role: Role | undefined) => void;
  status: UserStatus | undefined;
  onStatusChange: (status: UserStatus | undefined) => void;
  onClear: () => void;
}) {
  const hasFilters =
    searchValue !== "" || role !== undefined || status !== undefined;

  return (
    <div className="rounded-lg border border-border bg-surface p-3 sm:p-4">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_180px_180px_auto] md:items-end">
        <div className="flex flex-col gap-2">
          <Label htmlFor="user-search">Search users</Label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="user-search"
              type="search"
              value={searchValue}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search name or email"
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
          <Label htmlFor="user-role-filter">Role</Label>
          <Select
            items={ROLE_ITEMS}
            value={role ?? ALL}
            onValueChange={(value) =>
              onRoleChange(
                !value || value === ALL ? undefined : (value as Role),
              )
            }
          >
            <SelectTrigger id="user-role-filter" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ROLE_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="user-status-filter">Status</Label>
          <Select
            items={STATUS_ITEMS}
            value={status ?? ALL}
            onValueChange={(value) =>
              onStatusChange(
                !value || value === ALL ? undefined : (value as UserStatus),
              )
            }
          >
            <SelectTrigger id="user-status-filter" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_ITEMS.map((item) => (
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
            className="min-h-11 md:justify-self-end"
          >
            Clear filters
          </Button>
        ) : (
          <span aria-hidden="true" className="hidden md:block" />
        )}
      </div>
    </div>
  );
}
