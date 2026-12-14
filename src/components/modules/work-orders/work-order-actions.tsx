"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { AssignTechnicianDialog } from "@/components/modules/assignments/assign-technician-dialog";
import { RescheduleAppointmentDialog } from "@/components/modules/assignments/reschedule-appointment-dialog";
import { CancelWorkOrderDialog } from "@/components/modules/work-orders/cancel-work-order-dialog";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useMe } from "@/hooks/auth";
import { useWorkOrderActions } from "@/hooks/work-order";
import { getApiErrorMessage } from "@/lib/apiError";
import type {
  AssignmentStatus,
  WorkOrderAppointment,
  WorkOrderStatus,
} from "@/types";

const CANCELLABLE_STATUSES: WorkOrderStatus[] = [
  "AWAITING_ASSIGNMENT",
  "ASSIGNED",
  "SCHEDULED",
  "ARRIVED",
  "AWAITING_ESTIMATE_APPROVAL",
  "ESTIMATE_APPROVED",
  "IN_PROGRESS",
];

export function WorkOrderActions({
  id,
  status,
  serviceName,
  assignment,
  preferredDateTime,
  durationMinutes,
}: {
  id: string;
  status: WorkOrderStatus;
  serviceName: string;
  preferredDateTime: string | null;
  durationMinutes: number;
  assignment?: {
    id: string;
    status: AssignmentStatus;
    appointment: WorkOrderAppointment | null;
  } | null;
}) {
  const { data: user } = useMe();
  const { arrive, start } = useWorkOrderActions(id);
  const [pendingAction, setPendingAction] = useState<"arrive" | "start" | null>(
    null,
  );
  const isTechnician = user?.role === "TECHNICIAN";
  const isManager = user?.role === "MANAGER" || user?.role === "ADMIN";
  const canCancel = isManager && CANCELLABLE_STATUSES.includes(status);
  const canArrive = isTechnician && status === "SCHEDULED";
  const canStart = isTechnician && status === "ESTIMATE_APPROVED";
  const canDispatch =
    isManager &&
    ["AWAITING_ASSIGNMENT", "ASSIGNED", "SCHEDULED"].includes(status) &&
    (!assignment ||
      ["PENDING", "ACCEPTED", "REJECTED"].includes(assignment.status));
  const canManageAppointment =
    isManager &&
    Boolean(
      assignment?.appointment && assignment.appointment.status === "SCHEDULED",
    ) &&
    ["ASSIGNED", "SCHEDULED"].includes(status);

  const runAction = (action: "arrive" | "start") => {
    const mutation = action === "arrive" ? arrive : start;
    setPendingAction(action);
    mutation.mutate(undefined, {
      onSuccess: () =>
        toast.add({
          type: "success",
          title: action === "arrive" ? "Arrival marked" : "Work started",
          description:
            action === "arrive"
              ? "The work order is now marked as arrived."
              : "The work order is now in progress.",
        }),
      onError: (error) =>
        toast.add({
          type: "error",
          title:
            action === "arrive" ? "Can't mark arrival" : "Can't start work",
          description: getApiErrorMessage(error),
        }),
      onSettled: () => setPendingAction(null),
    });
  };

  if (
    !canArrive &&
    !canStart &&
    !canCancel &&
    !canDispatch &&
    !canManageAppointment
  ) {
    return (
      <p className="text-sm text-muted-foreground">
        No actions are available for your role at this stage.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {canArrive ? (
        <Button
          className="w-full"
          disabled={pendingAction !== null}
          onClick={() => runAction("arrive")}
        >
          {pendingAction === "arrive" ? (
            <>
              <Loader2 aria-hidden="true" className="animate-spin" />
              Marking arrival
            </>
          ) : (
            "Mark arrived"
          )}
        </Button>
      ) : null}
      {canStart ? (
        <Button
          className="w-full"
          disabled={pendingAction !== null}
          onClick={() => runAction("start")}
        >
          {pendingAction === "start" ? (
            <>
              <Loader2 aria-hidden="true" className="animate-spin" />
              Starting work
            </>
          ) : (
            "Start work"
          )}
        </Button>
      ) : null}
      {canDispatch ? (
        <AssignTechnicianDialog
          workOrderId={id}
          assignmentId={assignment?.id}
          preferredDateTime={preferredDateTime}
          currentStartTime={assignment?.appointment?.startTime}
        />
      ) : null}
      {canManageAppointment && assignment?.appointment ? (
        <RescheduleAppointmentDialog
          appointmentId={assignment.appointment.id}
          assignmentId={assignment.id}
          workOrderId={id}
          startTime={assignment.appointment.startTime}
          durationMinutes={durationMinutes}
        />
      ) : null}
      {canCancel ? (
        <CancelWorkOrderDialog id={id} serviceName={serviceName} />
      ) : null}
    </div>
  );
}
