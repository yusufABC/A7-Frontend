"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { UserAvatar } from "@/components/modules/public/user-avatar";
import { UserActions } from "@/components/modules/users/user-actions";
import {
  RoleBadge,
  UserStatusBadge,
} from "@/components/modules/users/user-badges";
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
import type { User } from "@/types";

export function UserTable({
  users,
  isLoading,
  isFetching,
  page,
  totalPages,
  currentUserId,
  onPageChange,
}: {
  users: User[];
  isLoading: boolean;
  isFetching: boolean;
  page: number;
  totalPages: number;
  currentUserId?: string;
  onPageChange: (page: number) => void;
}) {
  return (
    <section
      aria-busy={isFetching}
      className="overflow-hidden rounded-lg border border-border bg-surface"
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className="text-right">Actions</TableHead>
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
          ) : users.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="h-32 text-center">
                <p className="font-medium text-foreground">No users found.</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try a different search, role, or status filter.
                </p>
              </TableCell>
            </TableRow>
          ) : (
            users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <UserAvatar
                      name={user.name}
                      imageUrl={user.imageUrl}
                      size="sm"
                    />
                    <Link
                      href={`/admin/users/${user.id}`}
                      className="flex min-h-11 min-w-0 flex-col justify-center rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      <span className="font-medium text-foreground underline-offset-4 hover:underline">
                        {user.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {user.email}
                      </span>
                    </Link>
                  </div>
                </TableCell>
                <TableCell>
                  <RoleBadge role={user.role} />
                </TableCell>
                <TableCell>
                  <UserStatusBadge status={user.status} />
                </TableCell>
                <TableCell className="font-mono text-xs tabular-nums text-muted-foreground">
                  {formatDate(user.createdAt)}
                </TableCell>
                <TableCell className="text-right">
                  <UserActions
                    user={user}
                    currentUserId={currentUserId}
                    variant="row"
                  />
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
