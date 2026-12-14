"use client";

import {
  type QueryClient,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  approveServiceRequest,
  type CreateServiceRequestBody,
  cancelServiceRequest,
  createServiceRequest,
  declineServiceRequest,
} from "@/api/service-request.api";
import { queryKeys } from "@/hooks/query-keys";

function refreshLists(queryClient: QueryClient) {
  return queryClient.invalidateQueries({
    queryKey: queryKeys.serviceRequests.lists(),
  });
}

/**
 * A failed decision usually means the request moved on (already approved,
 * declined, or assigned). Refreshing the detail replaces the stale screen with
 * the server's current status.
 */
function refreshDetail(queryClient: QueryClient, id: string) {
  return queryClient.invalidateQueries({
    queryKey: queryKeys.serviceRequests.detail(id),
  });
}

export function useCreateServiceRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: CreateServiceRequestBody) => createServiceRequest(body),
    onSuccess: () => void refreshLists(queryClient),
  });
}

export function useCancelServiceRequest(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reason?: string) => cancelServiceRequest(id, reason),
    onSuccess: () => {
      void refreshLists(queryClient);
      void refreshDetail(queryClient, id);
    },
    onError: () => {
      void refreshLists(queryClient);
      void refreshDetail(queryClient, id);
    },
  });
}

export function useApproveServiceRequest(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => approveServiceRequest(id),
    onSuccess: () => {
      void refreshLists(queryClient);
      void refreshDetail(queryClient, id);
      void queryClient.invalidateQueries({
        queryKey: queryKeys.workOrders.all(),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.analytics.summary(),
      });
    },
    onError: () => {
      void refreshLists(queryClient);
      void refreshDetail(queryClient, id);
    },
  });
}

export function useDeclineServiceRequest(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reason: string) => declineServiceRequest(id, reason),
    onSuccess: () => {
      void refreshLists(queryClient);
      void refreshDetail(queryClient, id);
      void queryClient.invalidateQueries({
        queryKey: queryKeys.analytics.summary(),
      });
    },
    onError: () => {
      void refreshLists(queryClient);
      void refreshDetail(queryClient, id);
    },
  });
}
