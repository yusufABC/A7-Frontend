"use client";

import { AlertCircle, Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { useAppointmentActions } from "@/hooks/appointment";
import { getApiErrorMessage, getApiStatusCode } from "@/lib/apiError";
import { rescheduleAppointmentSchema } from "@/validation/assignment.validation";

function toLocalInputValue(value: string) {
  const date = new Date(value);
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60_000,
  );
  return localDate.toISOString().slice(0, 16);
}

export function RescheduleAppointmentDialog({
  appointmentId,
  assignmentId,
  workOrderId,
  startTime: initialStartTime,
  durationMinutes,
}: {
  appointmentId: string;
  assignmentId: string;
  workOrderId: string;
  startTime: string;
  durationMinutes: number;
}) {
  const [open, setOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [startTime, setStartTime] = useState(
    toLocalInputValue(initialStartTime),
  );
  const [error, setError] = useState("");
  const { reschedule, cancel } = useAppointmentActions(
    appointmentId,
    workOrderId,
    assignmentId,
  );
  const isPending = reschedule.isPending || cancel.isPending;

  const submitReschedule = () => {
    setError("");
    const start = startTime ? new Date(startTime) : null;
    const parsed = rescheduleAppointmentSchema.safeParse({
      startTime: start?.toISOString() ?? "",
      endTime:
        start && durationMinutes > 0
          ? new Date(start.getTime() + durationMinutes * 60_000).toISOString()
          : "",
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the visit time.");
      return;
    }

    reschedule.mutate(parsed.data, {
      onSuccess: () => {
        toast.add({
          type: "success",
          title: "Appointment rescheduled",
          description: "The new visit time has been saved.",
        });
        setOpen(false);
      },
      onError: (mutationError) => {
        setError(
          getApiStatusCode(mutationError) === 409
            ? "This technician already has a visit during that time. Choose another time."
            : getApiErrorMessage(mutationError),
        );
      },
    });
  };

  const confirmCancel = () => {
    cancel.mutate(undefined, {
      onSuccess: () => {
        toast.add({
          type: "success",
          title: "Appointment cancelled",
          description: "The appointment is no longer scheduled.",
        });
        setCancelOpen(false);
      },
      onError: (mutationError) => {
        toast.add({
          type: "error",
          title: "Can't cancel appointment",
          description: getApiErrorMessage(mutationError),
        });
      },
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!isPending) {
            setOpen(nextOpen);
            if (!nextOpen) setError("");
          }
        }}
      >
        <DialogTrigger
          render={
            <Button variant="outline" disabled={isPending} className="w-full" />
          }
        >
          Reschedule appointment
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reschedule visit</DialogTitle>
            <DialogDescription>
              Choose a future start time. The end time is calculated from the
              service duration, and the server checks for overlapping visits.
            </DialogDescription>
          </DialogHeader>
          <div className="max-w-md">
            <label
              htmlFor="reschedule-start-time"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Visit starts <span aria-hidden="true">*</span>
            </label>
            <input
              id="reschedule-start-time"
              type="datetime-local"
              required
              value={startTime}
              onChange={(event) => setStartTime(event.target.value)}
              className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Visit length: {durationMinutes} minutes. The end time updates
              automatically.
            </p>
          </div>
          {error ? (
            <p
              className="flex items-start gap-2 rounded-md border border-signal-danger bg-surface p-3 text-sm text-signal-danger"
              role="alert"
            >
              <AlertCircle
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              {error}
            </p>
          ) : null}
          <DialogFooter>
            <Button
              variant="outline"
              disabled={isPending}
              onClick={() => setOpen(false)}
            >
              Close
            </Button>
            <Button onClick={submitReschedule} disabled={isPending}>
              {reschedule.isPending ? (
                <>
                  <Loader2 aria-hidden="true" className="animate-spin" />
                  Saving time
                </>
              ) : (
                "Save new time"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={cancelOpen}
        onOpenChange={(nextOpen) => !isPending && setCancelOpen(nextOpen)}
      >
        <DialogTrigger
          render={
            <Button
              variant="outline"
              disabled={isPending}
              className="w-full text-signal-danger"
            />
          }
        >
          Cancel appointment
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel this appointment?</DialogTitle>
            <DialogDescription>
              This will cancel the appointment. It will not cancel the work
              order or assignment.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={isPending}
              onClick={() => setCancelOpen(false)}
            >
              Keep appointment
            </Button>
            <Button
              variant="destructive"
              disabled={isPending}
              onClick={confirmCancel}
            >
              {cancel.isPending ? (
                <>
                  <Loader2 aria-hidden="true" className="animate-spin" />
                  Cancelling
                </>
              ) : (
                "Cancel appointment"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
