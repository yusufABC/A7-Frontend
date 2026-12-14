"use client";

import { useForm } from "@tanstack/react-form";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { FormField, fieldErrorMessage } from "@/components/form/field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useCancelServiceRequest } from "@/hooks/service-request";
import { getApiErrorMessage } from "@/lib/apiError";
import {
  cancelServiceRequestSchema,
  MAX_REASON_LENGTH,
} from "@/validation/service-request.validation";

/**
 * Cancelling is irreversible, so it asks first and accepts an optional reason.
 * The dialog stays open on failure with the typed reason intact.
 */
export function CancelRequestDialog({
  requestId,
  serviceName,
}: {
  requestId: string;
  serviceName: string;
}) {
  const [open, setOpen] = useState(false);
  const cancelMutation = useCancelServiceRequest(requestId);

  const form = useForm({
    defaultValues: { reason: "" },
    validators: { onSubmit: cancelServiceRequestSchema },
    onSubmit: ({ value }) => {
      cancelMutation.mutate(value.reason || undefined, {
        onSuccess: () => {
          toast.add({
            type: "success",
            title: "Request cancelled",
            description: "No further work will be scheduled for this request.",
          });
          form.reset();
          setOpen(false);
        },
        onError: (error) => {
          toast.add({
            type: "error",
            title: "Can't cancel this request",
            description: getApiErrorMessage(error),
          });
        },
      });
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="outline"
            className="w-full border-border-strong text-signal-danger hover:bg-signal-danger-surface"
          />
        }
      >
        Cancel request
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cancel this request?</DialogTitle>
          <DialogDescription>
            {serviceName} will be marked cancelled. You can open a new request
            at any time.
          </DialogDescription>
        </DialogHeader>

        <form
          noValidate
          aria-busy={cancelMutation.isPending}
          onSubmit={(event) => {
            event.preventDefault();
            form.handleSubmit();
          }}
          className="flex flex-col gap-4"
        >
          <form.Field name="reason">
            {(field) => {
              const error = field.state.meta.isTouched
                ? fieldErrorMessage(field.state.meta.errors)
                : undefined;

              return (
                <FormField
                  id="cancel-reason"
                  label="Reason (optional)"
                  hint="A short note helps the service team understand why."
                  error={error}
                >
                  {(aria) => (
                    <>
                      <Textarea
                        id="cancel-reason"
                        name="reason"
                        value={field.state.value}
                        maxLength={MAX_REASON_LENGTH}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        onBlur={field.handleBlur}
                        {...aria}
                      />
                      <p className="self-end font-mono text-xs tabular-nums text-muted-foreground">
                        {field.state.value.length}/{MAX_REASON_LENGTH}
                      </p>
                    </>
                  )}
                </FormField>
              );
            }}
          </form.Field>

          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>
              Keep request
            </DialogClose>
            <Button
              type="submit"
              variant="destructive"
              disabled={cancelMutation.isPending}
            >
              {cancelMutation.isPending ? (
                <>
                  <Loader2 aria-hidden="true" className="animate-spin" />
                  Cancelling
                </>
              ) : (
                "Cancel request"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
