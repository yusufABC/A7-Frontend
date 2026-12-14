"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  cancelWorkOrder,
  markWorkOrderArrived,
  startWorkOrder,
  submitServiceReport,
} from "@/api/work-order.api";
import { queryKeys } from "@/hooks/query-keys";
import type { ServiceReportPayload } from "@/types";

function invalidateWorkOrderData(
  queryClient: ReturnType<typeof useQueryClient>,
  id: string,
) {
  void queryClient.invalidateQueries({
    queryKey: queryKeys.workOrders.detail(id),
  });
  void queryClient.invalidateQueries({
    queryKey: queryKeys.workOrders.lists(),
  });
  void queryClient.invalidateQueries({
    queryKey: queryKeys.assignments.lists(),
  });
  void queryClient.invalidateQueries({
    queryKey: queryKeys.serviceRequests.lists(),
  });
  void queryClient.invalidateQueries({
    queryKey: queryKeys.analytics.summary(),
  });
}

export function useWorkOrderActions(id: string) {
  const queryClient = useQueryClient();
  const onSettled = () => invalidateWorkOrderData(queryClient, id);

  const arrive = useMutation({
    mutationFn: () => markWorkOrderArrived(id),
    onSettled,
  });
  const start = useMutation({
    mutationFn: () => startWorkOrder(id),
    onSettled,
  });
  const cancel = useMutation({
    mutationFn: (reason: string) => cancelWorkOrder(id, reason),
    onSettled,
  });
  const report = useMutation({
    mutationFn: (payload: ServiceReportPayload) =>
      submitServiceReport(id, payload),
    onSettled: () => {
      onSettled();
      void queryClient.invalidateQueries({ queryKey: ["invoices"] });
    },
  });

  return { arrive, start, cancel, report };
}
