"use client";

import { AlertCircle, Loader2, Star } from "lucide-react";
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
import {
  useAssignmentActions,
  useAssignTechnician,
  useAvailableTechnicians,
} from "@/hooks/assignment";
import { getApiErrorMessage, getApiStatusCode } from "@/lib/apiError";
import { assignTechnicianSchema } from "@/validation/assignment.validation";

function toLocalInputValue(value: string | null | undefined) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60_000,
  );
  return localDate.toISOString().slice(0, 16);
}

function formatJsonList(value: unknown) {
  if (!Array.isArray(value)) return "Not listed";
  const items = value.filter(
    (item): item is string => typeof item === "string",
  );
  return items.length ? items.join(", ") : "Not listed";
}

export function AssignTechnicianDialog({
  workOrderId,
  assignmentId,
  preferredDateTime,
  currentStartTime,
}: {
  workOrderId: string;
  assignmentId?: string;
  preferredDateTime: string | null;
  currentStartTime?: string | null;
}) {
  const preferredStartTime = toLocalInputValue(
    preferredDateTime ?? currentStartTime,
  );
  const [open, setOpen] = useState(false);
  const [technicianId, setTechnicianId] = useState("");
  const [startTime, setStartTime] = useState(preferredStartTime);
  const [fieldError, setFieldError] = useState("");
  const [requestError, setRequestError] = useState("");
  const availableQuery = useAvailableTechnicians(workOrderId, open);
  const assign = useAssignTechnician(workOrderId);
  const { reassign } = useAssignmentActions(assignmentId ?? "");
  const isPending = assign.isPending || reassign.isPending;
  const isReassigning = Boolean(assignmentId);

  const submit = () => {
    setFieldError("");
    setRequestError("");

    const parsed = assignTechnicianSchema.safeParse({
      technicianId,
      startTime: startTime ? new Date(startTime).toISOString() : "",
    });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      setFieldError(issue?.message ?? "Check the technician and visit time.");
      return;
    }

    const mutation = isReassigning ? reassign : assign;
    mutation.mutate(parsed.data, {
      onSuccess: () => {
        setOpen(false);
        setTechnicianId("");
        setStartTime(preferredStartTime);
      },
      onError: (error) => {
        const status = getApiStatusCode(error);
        setRequestError(
          status === 409
            ? "This technician already has a visit during that time. Choose another time or technician."
            : getApiErrorMessage(error),
        );
      },
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isPending) {
          setOpen(nextOpen);
          if (!nextOpen) {
            setFieldError("");
            setRequestError("");
          }
        }
      }}
    >
      <DialogTrigger render={<Button disabled={isPending} />}>
        {isReassigning ? "Reassign technician" : "Assign technician"}
      </DialogTrigger>
      <DialogContent className="max-h-[min(90dvh,820px)] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isReassigning ? "Reassign technician" : "Assign technician"}
          </DialogTitle>
          <DialogDescription>
            Choose a technician who matches the service skill. The customer’s
            preferred time is prefilled when available; the service duration
            determines the visit end time.
          </DialogDescription>
        </DialogHeader>

        {availableQuery.isPending ? (
          <output
            className="block rounded-md border border-border bg-surface-muted p-4 text-sm text-muted-foreground"
            aria-busy="true"
          >
            Loading technicians…
          </output>
        ) : availableQuery.isError ? (
          <div
            className="rounded-md border border-signal-danger bg-surface p-3 text-sm text-signal-danger"
            role="alert"
          >
            {getApiErrorMessage(availableQuery.error)}
            <Button
              className="ml-2"
              size="sm"
              variant="outline"
              onClick={() => void availableQuery.refetch()}
            >
              Retry
            </Button>
          </div>
        ) : availableQuery.data?.length ? (
          <div className="space-y-4">
            <fieldset className="space-y-2">
              <legend className="mb-1.5 text-sm font-medium text-foreground">
                Available technicians <span aria-hidden="true">*</span>
              </legend>
              {availableQuery.data.map((technician) => (
                <label
                  key={technician.id}
                  className={`block cursor-pointer rounded-md border p-3 transition-colors focus-within:ring-2 focus-within:ring-ring ${technicianId === technician.id ? "border-primary bg-accent" : "border-border bg-surface hover:bg-accent"}`}
                >
                  <span className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="available-technician"
                      value={technician.id}
                      checked={technicianId === technician.id}
                      onChange={() => setTechnicianId(technician.id)}
                      className="mt-1 accent-primary"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium text-foreground">
                          {technician.name}
                        </span>
                        {technician.averageRating !== null ? (
                          <span className="inline-flex items-center gap-1 font-mono text-xs tabular-nums text-foreground">
                            <Star
                              aria-hidden="true"
                              className="size-3 text-primary"
                            />
                            {technician.averageRating.toFixed(2)}
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-0.5 block text-sm text-muted-foreground">
                        {technician.professionalTitle}
                      </span>
                      <span className="mt-2 block text-xs text-muted-foreground">
                        Skills: {formatJsonList(technician.skills)}
                      </span>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        Service areas: {formatJsonList(technician.serviceAreas)}
                      </span>
                    </span>
                  </span>
                </label>
              ))}
            </fieldset>

            <div className="max-w-md">
              <label
                htmlFor="assignment-start-time"
                className="mb-1.5 block text-sm font-medium text-foreground"
              >
                Visit starts <span aria-hidden="true">*</span>
              </label>
              <input
                id="assignment-start-time"
                type="datetime-local"
                required
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
                aria-describedby="assignment-time-help"
                aria-invalid={Boolean(fieldError && !startTime)}
                className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <p
                id="assignment-time-help"
                className="mt-1 text-xs text-muted-foreground"
              >
                Uses your local timezone. The visit end time is calculated from
                the service duration.
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-md border border-dashed border-border-strong bg-surface-muted p-4">
            <p className="font-medium text-foreground">
              No matching technicians found
            </p>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Check the service skill and technician profiles, or try again
              later.
            </p>
          </div>
        )}

        {fieldError || requestError ? (
          <p
            className="flex items-start gap-2 rounded-md border border-signal-danger bg-surface p-3 text-sm text-signal-danger"
            role="alert"
          >
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            {fieldError || requestError}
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
          <Button
            onClick={submit}
            disabled={isPending || !availableQuery.data?.length}
          >
            {isPending ? (
              <>
                <Loader2 aria-hidden="true" className="animate-spin" />
                Saving assignment
              </>
            ) : isReassigning ? (
              "Reassign technician"
            ) : (
              "Assign technician"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
