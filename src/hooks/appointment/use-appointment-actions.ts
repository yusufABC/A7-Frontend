"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  cancelAppointment,
  rescheduleAppointment,
} from "@/api/appointment.api";
import { queryKeys } from "@/hooks/query-keys";
import type { RescheduleAppointmentPayload } from "@/types";

export function useAppointmentActions(
  appointmentId: string,
  workOrderId: string,
  assignmentId: string,
) {
  const queryClient = useQueryClient();
  const invalidate = () => {
    void queryClient.invalidateQueries({
      queryKey: queryKeys.appointments.detail(appointmentId),
    });
    void queryClient.invalidateQueries({
      queryKey: queryKeys.assignments.detail(assignmentId),
    });
    void queryClient.invalidateQueries({
      queryKey: queryKeys.assignments.lists(),
    });
    void queryClient.invalidateQueries({
      queryKey: queryKeys.workOrders.detail(workOrderId),
    });
    void queryClient.invalidateQueries({
      queryKey: queryKeys.workOrders.lists(),
    });
    void queryClient.invalidateQueries({ queryKey: ["notifications"] });
  };

  const reschedule = useMutation({
    mutationFn: (payload: RescheduleAppointmentPayload) =>
      rescheduleAppointment(appointmentId, payload),
    onSettled: invalidate,
  });
  const cancel = useMutation({
    mutationFn: () => cancelAppointment(appointmentId),
    onSettled: invalidate,
  });

  return { reschedule, cancel };
}
