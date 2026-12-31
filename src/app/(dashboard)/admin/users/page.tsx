"use client";

import { useState } from "react";
import { ErrorState } from "@/components/common/error-state";
import { PageHeader } from "@/components/common/page-header";
import { UserFilters } from "@/components/modules/users/user-filters";
import { UserTable } from "@/components/modules/users/user-table";
import { useMe } from "@/hooks/auth";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useUsers } from "@/hooks/user.hook";
import { getApiErrorMessage } from "@/lib/apiError";
import type { Role, UserStatus } from "@/types";

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [role, setRole] = useState<Role | undefined>(undefined);
  const [status, setStatus] = useState<UserStatus | undefined>(undefined);
  const [page, setPage] = useState(1);

  const { data: me } = useMe();
  const usersQuery = useUsers({
    page,
    limit: 10,
    searchTerm: debouncedSearch.trim() || undefined,
    role,
    status,
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const meta = usersQuery.data?.meta;

  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        title="Users"
        description="Find accounts, change roles, and control who can sign in."
      />

      <UserFilters
        searchValue={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        role={role}
        onRoleChange={(value) => {
          setRole(value);
          setPage(1);
        }}
        status={status}
        onStatusChange={(value) => {
          setStatus(value);
          setPage(1);
        }}
        onClear={() => {
          setSearch("");
          setRole(undefined);
          setStatus(undefined);
          setPage(1);
        }}
      />

      {usersQuery.isError ? (
        <ErrorState
          title="Can't load users"
          message={getApiErrorMessage(usersQuery.error)}
          onRetry={() => void usersQuery.refetch()}
          isRetrying={usersQuery.isFetching}
        />
      ) : (
        <UserTable
          users={usersQuery.data?.data ?? []}
          isLoading={usersQuery.isPending}
          isFetching={usersQuery.isFetching}
          page={page}
          totalPages={meta?.totalPages ?? 1}
          currentUserId={me?.id}
          onPageChange={setPage}
        />
      )}
    </section>
  );
}
