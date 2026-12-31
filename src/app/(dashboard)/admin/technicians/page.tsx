"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { ErrorPanel } from "@/components/modules/public/error-panel";
import { AdminTechnicianSheet } from "@/components/modules/technicians/admin-technician-sheet";
import { TechnicianTable } from "@/components/modules/technicians/technician-table";
import { Input } from "@/components/ui/input";
import { useTechnicians } from "@/hooks/technician";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { getApiErrorMessage } from "@/lib/apiError";
import type { AdminTechnicianListItem } from "@/types";

export default function AdminTechniciansPage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AdminTechnicianListItem | null>(
    null,
  );
  const [sheetOpen, setSheetOpen] = useState(false);

  const techniciansQuery = useTechnicians({
    page,
    limit: 10,
    searchTerm: debouncedSearch || undefined,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const meta = techniciansQuery.data?.meta;

  return (
    <section className="flex flex-col gap-5">
      <header className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Technicians</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Review profiles, skills, ratings, and account status.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <label htmlFor="technician-search" className="sr-only">
            Search technicians
          </label>
          <Search
            aria-hidden="true"
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id="technician-search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search name, email, or title"
            className="pl-9"
          />
        </div>
      </header>

      {techniciansQuery.isError ? (
        <ErrorPanel
          title="Can't load technicians"
          message={getApiErrorMessage(techniciansQuery.error)}
          onRetry={() => void techniciansQuery.refetch()}
          isRetrying={techniciansQuery.isFetching}
        />
      ) : (
        <TechnicianTable
          technicians={techniciansQuery.data?.data ?? []}
          isLoading={techniciansQuery.isPending}
          isFetching={techniciansQuery.isFetching}
          page={page}
          totalPages={meta?.totalPages ?? 1}
          onPageChange={setPage}
          onSelect={(technician) => {
            setSelected(technician);
            setSheetOpen(true);
          }}
        />
      )}

      <AdminTechnicianSheet
        technician={sheetOpen ? selected : null}
        open={sheetOpen}
        onOpenChange={(open) => {
          setSheetOpen(open);
          if (!open) setSelected(null);
        }}
      />
    </section>
  );
}
