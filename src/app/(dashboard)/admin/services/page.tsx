"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { ErrorPanel } from "@/components/modules/public/error-panel";
import { DeleteServiceDialog } from "@/components/modules/services/delete-service-dialog";
import {
  DEFAULT_SERVICE_SORT,
  ServiceFilters,
} from "@/components/modules/services/service-filters";
import { ServiceFormSheet } from "@/components/modules/services/service-form-sheet";
import { ServiceTable } from "@/components/modules/services/service-table";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  useAdminServices,
  useServiceActions,
} from "@/hooks/service/use-admin-services";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { getApiErrorMessage } from "@/lib/apiError";
import type {
  Service,
  ServiceActiveFilter,
  ServiceListParams,
  ServiceSortField,
  ServiceSortOrder,
} from "@/types";

const PAGE_SIZE = 10;

function parseSort(sortValue: string): {
  sortBy: ServiceSortField;
  sortOrder: ServiceSortOrder;
} {
  const [sortBy, sortOrder] = sortValue.split(":");
  return {
    sortBy: (sortBy as ServiceSortField) || "createdAt",
    sortOrder: sortOrder === "asc" ? "asc" : "desc",
  };
}

export default function AdminServicesPage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [activeFilter, setActiveFilter] = useState<
    ServiceActiveFilter | undefined
  >(undefined);
  const [sortValue, setSortValue] = useState(DEFAULT_SERVICE_SORT);
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [deletingService, setDeletingService] = useState<Service | null>(null);

  const { sortBy, sortOrder } = parseSort(sortValue);
  const params: ServiceListParams = {
    page,
    limit: PAGE_SIZE,
    searchTerm: debouncedSearch.trim() || undefined,
    isActive: activeFilter,
    sortBy,
    sortOrder,
  };

  const servicesQuery = useAdminServices(params);
  const actions = useServiceActions();
  const meta = servicesQuery.data?.meta;
  const togglingId = actions.toggleActive.isPending
    ? actions.toggleActive.variables?.id
    : undefined;

  const updateFilter = (apply: () => void) => {
    apply();
    setPage(1);
  };

  const handleToggleActive = (service: Service) => {
    const nextActive = !service.isActive;
    actions.toggleActive.mutate(
      { id: service.id, isActive: nextActive },
      {
        onSuccess: () =>
          toast.add({
            type: "success",
            title: nextActive ? "Service activated" : "Service deactivated",
            description: nextActive
              ? `${service.name} is now visible in the public catalog.`
              : `${service.name} is hidden from the public catalog.`,
          }),
        onError: (error) =>
          toast.add({
            type: "error",
            title: "Can't update the service",
            description: getApiErrorMessage(error),
          }),
      },
    );
  };

  return (
    <section className="flex flex-col gap-5">
      <header className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Services</h1>
          <p className="mt-2 max-w-[68ch] text-sm leading-6 text-muted-foreground">
            Maintain the public catalog, pricing, and service availability.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => {
            setEditingService(null);
            setFormOpen(true);
          }}
          className="self-start sm:self-auto"
        >
          <Plus aria-hidden="true" />
          Add service
        </Button>
      </header>

      <ServiceFilters
        searchValue={search}
        onSearchChange={(value) => updateFilter(() => setSearch(value))}
        activeFilter={activeFilter}
        onActiveFilterChange={(value) =>
          updateFilter(() => setActiveFilter(value))
        }
        sortValue={sortValue}
        onSortChange={(value) => updateFilter(() => setSortValue(value))}
        onClear={() =>
          updateFilter(() => {
            setSearch("");
            setActiveFilter(undefined);
            setSortValue(DEFAULT_SERVICE_SORT);
          })
        }
      />

      {servicesQuery.isError ? (
        <ErrorPanel
          title="Can't load services"
          message={getApiErrorMessage(servicesQuery.error)}
          onRetry={() => void servicesQuery.refetch()}
          isRetrying={servicesQuery.isFetching}
        />
      ) : (
        <ServiceTable
          services={servicesQuery.data?.data ?? []}
          isLoading={servicesQuery.isPending}
          isFetching={servicesQuery.isFetching}
          page={page}
          totalPages={meta?.totalPages ?? 1}
          total={meta?.total}
          onPageChange={setPage}
          onEdit={(service) => {
            setEditingService(service);
            setFormOpen(true);
          }}
          onDelete={setDeletingService}
          onToggleActive={handleToggleActive}
          togglingId={togglingId}
        />
      )}

      <ServiceFormSheet
        open={formOpen}
        onOpenChange={setFormOpen}
        service={editingService}
      />

      <DeleteServiceDialog
        service={deletingService}
        open={deletingService !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingService(null);
        }}
      />
    </section>
  );
}
