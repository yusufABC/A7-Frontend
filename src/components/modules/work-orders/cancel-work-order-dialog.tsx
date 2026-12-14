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
import { useWorkOrderActions } from "@/hooks/work-order";
import { getApiErrorMessage } from "@/lib/apiError";
import { cancelWorkOrderSchema } from "@/validation/work-order.validation";

export function CancelWorkOrderDialog({
  id,
  serviceName,
}: {
  id: string;
  serviceName: string;
}) {
  const [open, setOpen] = useState(false);
  const { cancel } = useWorkOrderActions(id);
  const form = useForm({
    defaultValues: { reason: "" },
    validators: { onSubmit: cancelWorkOrderSchema },
    onSubmit: ({ value }) => {
      cancel.mutate(value.reason, {
        onSuccess: () => {
          toast.add({
            type: "success",
            title: "Work order cancelled",
            description:
              "The customer and assigned technician will see the updated status.",
          });
          form.reset();
          setOpen(false);
        },
        onError: (error) =>
          toast.add({
            type: "error",
            title: "Can't cancel this work order",
            description: getApiErrorMessage(error),
          }),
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
        Cancel work order
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cancel this work order?</DialogTitle>
          <DialogDescription>
            {serviceName} and its service request will be marked cancelled. This
            action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <form
          noValidate
          aria-busy={cancel.isPending}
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
                  id="work-order-cancel-reason"
                  label="Cancellation reason"
                  hint="Required · 500 characters maximum"
                  error={error}
                >
                  {(aria) => (
                    <>
                      <Textarea
                        id="work-order-cancel-reason"
                        name="reason"
                        value={field.state.value}
                        maxLength={500}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        onBlur={field.handleBlur}
                        {...aria}
                      />
                      <p className="self-end font-mono text-xs tabular-nums text-muted-foreground">
                        {field.state.value.length}/500
                      </p>
                    </>
                  )}
                </FormField>
              );
            }}
          </form.Field>
          <DialogFooter>
            <DialogClose
              render={
                <Button
                  type="button"
                  variant="outline"
                  disabled={cancel.isPending}
                />
              }
            >
              Keep work order
            </DialogClose>
            <Button
              type="submit"
              variant="destructive"
              disabled={cancel.isPending}
            >
              {cancel.isPending ? (
                <>
                  <Loader2 aria-hidden="true" className="animate-spin" />
                  Cancelling
                </>
              ) : (
                "Cancel work order"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
