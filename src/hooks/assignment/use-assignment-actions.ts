"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  acceptAssignment,
  assignTechnicianToWorkOrder,
  reassignAssignment,
  rejectAssignment,
} from "@/api/assignment.api";
import { queryKeys } from "@/hooks/query-keys";
import type { AssignTechnicianPayload } from "@/types";

function invalidateAssignmentData(
  queryClient: ReturnType<typeof useQueryClient>,
  assignmentId?: string,
  workOrderId?: string,
) {
  void queryClient.invalidateQueries({
    queryKey: queryKeys.assignments.lists(),
  });
  if (assignmentId) {
    void queryClient.invalidateQueries({
      queryKey: queryKeys.assignments.detail(assignmentId),
    });
  }
  void queryClient.invalidateQueries({
    queryKey: queryKeys.workOrders.lists(),
  });
  if (workOrderId) {
    void queryClient.invalidateQueries({
      queryKey: queryKeys.workOrders.detail(workOrderId),
    });
  } else {
    void queryClient.invalidateQueries({
      queryKey: queryKeys.workOrders.all(),
    });
  }
  void queryClient.invalidateQueries({
    queryKey: queryKeys.serviceRequests.lists(),
  });
  void queryClient.invalidateQueries({
    queryKey: queryKeys.analytics.summary(),
  });
  void queryClient.invalidateQueries({ queryKey: ["notifications"] });
}

export function useAssignmentActions(assignmentId: string) {
  const queryClient = useQueryClient();
  const onSettled = () => invalidateAssignmentData(queryClient, assignmentId);

  const accept = useMutation({
    mutationFn: () => acceptAssignment(assignmentId),
    onSettled,
  });
  const reject = useMutation({
    mutationFn: (reason: string) => rejectAssignment(assignmentId, reason),
    onSettled,
  });
  const reassign = useMutation({
    mutationFn: (payload: AssignTechnicianPayload) =>
      reassignAssignment(assignmentId, payload),
    onSettled,
  });

  return { accept, reject, reassign };
}

export function useAssignTechnician(workOrderId: string) {
  const queryClient = useQueryClient();
  const assign = useMutation({
    mutationFn: (payload: AssignTechnicianPayload) =>
      assignTechnicianToWorkOrder(workOrderId, payload),
    onSettled: () =>
      invalidateAssignmentData(queryClient, undefined, workOrderId),
  });

  return assign;
}
