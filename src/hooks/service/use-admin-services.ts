"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createService,
  deleteService,
  getAdminServices,
  updateService,
} from "@/api/service.api";
import { queryKeys } from "@/hooks/query-keys";
import { getApiStatusCode } from "@/lib/apiError";
import type {
  ApiResponse,
  CreateServicePayload,
  Service,
  ServiceListParams,
  UpdateServicePayload,
} from "@/types";

function serviceRetry(failureCount: number, error: Error) {
  const status = getApiStatusCode(error);
  if (status && status < 500) return false;
  return failureCount < 1;
}

/** `GET /services/all` — admin catalog list with filters and pagination. */
export function useAdminServices(params: ServiceListParams = {}) {
  return useQuery<ApiResponse<Service[]>>({
    queryKey: queryKeys.services.adminList(
      params as unknown as Record<string, unknown>,
    ),
    queryFn: () => getAdminServices(params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    retry: serviceRetry,
  });
}

/**
 * Admin catalog mutations. Every mutation invalidates the whole `["services"]`
 * tree so the admin list, public catalog, and detail pages stay in sync.
 */
export function useServiceActions() {
  const queryClient = useQueryClient();

  const invalidateServices = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.services.root() });

  const create = useMutation({
    mutationFn: (payload: CreateServicePayload) => createService(payload),
    onSuccess: () => {
      void invalidateServices();
    },
  });

  const update = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateServicePayload;
    }) => updateService(id, payload),
    onSuccess: () => {
      void invalidateServices();
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteService(id),
    onSuccess: () => {
      void invalidateServices();
    },
  });

  /**
   * Active toggle uses optimistic UI: every cached admin page flips at once,
   * and an error restores the exact snapshots taken before the request.
   */
  const toggleActive = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      updateService(id, { isActive }),
    onMutate: async ({ id, isActive }) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.services.adminAll(),
      });
      const previous = queryClient.getQueriesData<ApiResponse<Service[]>>({
        queryKey: queryKeys.services.adminAll(),
      });

      queryClient.setQueriesData<ApiResponse<Service[]>>(
        { queryKey: queryKeys.services.adminAll() },
        (old) =>
          old
            ? {
                ...old,
                data: old.data.map((service) =>
                  service.id === id ? { ...service, isActive } : service,
                ),
              }
            : old,
      );

      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (!context?.previous) return;
      for (const [queryKey, data] of context.previous) {
        queryClient.setQueryData(queryKey, data);
      }
    },
    onSettled: () => {
      void invalidateServices();
    },
  });

  return { create, update, remove, toggleActive };
}
