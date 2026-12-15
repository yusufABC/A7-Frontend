"use client";

import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useEstimateActions } from "@/hooks/estimate.hook";
import { getApiErrorMessage } from "@/lib/apiError";
import { requestEstimateRevisionSchema } from "@/validation/estimate.validation";

export function RevisionRequestDialog({
  estimateId,
  workOrderId,
  open,
  onOpenChange,
}: {
  estimateId: string;
  workOrderId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const actions = useEstimateActions(workOrderId);
  const [formError, setFormError] = useState<string>();
  const form = useForm({
    defaultValues: { note: "" },
    validators: { onSubmit: requestEstimateRevisionSchema },
    onSubmit: ({ value }) => {
      setFormError(undefined);
      actions.revision.mutate(
        {
          estimateId,
          payload: value.note ? { note: value.note } : {},
        },
        {
          onSuccess: () => {
            toast.add({
              type: "success",
              title: "Revision requested",
              description: "The technician has been notified.",
            });
            form.reset();
            onOpenChange(false);
          },
          onError: (error) => {
            setFormError(getApiErrorMessage(error));
            toast.add({
              type: "error",
              title: "Can't request a revision",
              description: getApiErrorMessage(error),
            });
          },
        },
      );
    },
  });

  const busy = actions.revision.isPending || form.state.isSubmitting;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Request an estimate revision</DialogTitle>
          <DialogDescription>
            Add a note to explain what the technician should review. The note is
            optional.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
          noValidate
        >
          <form.Field name="note">
            {(field) => (
              <div>
                <label
                  htmlFor="estimate-revision-note"
                  className="mb-1.5 block text-sm font-medium text-foreground"
                >
                  Note{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </label>
                <Textarea
                  id="estimate-revision-note"
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  maxLength={1000}
                  rows={4}
                  aria-describedby="estimate-revision-count"
                />
                <p
                  id="estimate-revision-count"
                  className="mt-1 text-xs text-muted-foreground"
                >
                  {field.state.value.length} of 1000 characters
                </p>
              </div>
            )}
          </form.Field>
          {formError ? (
            <p role="alert" className="text-sm text-signal-danger">
              {formError}
            </p>
          ) : null}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={busy}
              className="min-h-11"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={busy} className="min-h-11">
              {busy ? "Sending request…" : "Request revision"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
