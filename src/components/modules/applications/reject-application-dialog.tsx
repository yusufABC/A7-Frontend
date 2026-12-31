"use client";

import { useForm } from "@tanstack/react-form";
import { Loader2 } from "lucide-react";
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
import { useTechnicianApplicationActions } from "@/hooks/technician-application.hook";
import { getApiErrorMessage } from "@/lib/apiError";
import { rejectTechnicianApplicationSchema } from "@/validation/technician-application.validation";

export function RejectApplicationDialog({
  applicationId,
  open,
  onOpenChange,
  onSuccess,
}: {
  applicationId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}) {
  const actions = useTechnicianApplicationActions();
  const form = useForm({
    defaultValues: { reviewNote: "" },
    validators: {
      onSubmit: ({ value }) => {
        const parsed = rejectTechnicianApplicationSchema.safeParse(value);
        return parsed.success ? undefined : parsed.error.issues;
      },
    },
    onSubmit: ({ value }) => {
      actions.reject.mutate(
        { id: applicationId, payload: { reviewNote: value.reviewNote } },
        {
          onSuccess: () => {
            toast.add({
              type: "success",
              title: "Application rejected",
              description:
                "The applicant can read the review note and reapply.",
            });
            form.reset();
            onOpenChange(false);
            onSuccess?.();
          },
          onError: (error) =>
            toast.add({
              type: "error",
              title: "Can't reject the application",
              description: getApiErrorMessage(error),
            }),
        },
      );
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reject application</DialogTitle>
          <DialogDescription>
            Add a clear review note so the applicant knows what to fix.
          </DialogDescription>
        </DialogHeader>
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
        >
          <form.Field name="reviewNote">
            {(field) => {
              const errors = field.state.meta.errors;
              const error =
                typeof errors[0] === "string"
                  ? errors[0]
                  : (errors[0] as { message?: string } | undefined)?.message;
              return (
                <div>
                  <label
                    htmlFor="reject-review-note"
                    className="mb-2 block text-sm font-medium text-foreground"
                  >
                    Review note <span className="text-signal-danger">*</span>
                  </label>
                  <Textarea
                    id="reject-review-note"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    maxLength={1000}
                    rows={5}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={
                      error ? "reject-review-error" : "reject-review-count"
                    }
                  />
                  {error ? (
                    <p
                      id="reject-review-error"
                      role="alert"
                      className="mt-2 text-sm font-medium text-signal-danger"
                    >
                      {error}
                    </p>
                  ) : (
                    <p
                      id="reject-review-count"
                      className="mt-1 text-xs text-muted-foreground"
                    >
                      {field.state.value.length} of 1000 characters
                    </p>
                  )}
                </div>
              );
            }}
          </form.Field>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={actions.reject.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={actions.reject.isPending}
            >
              {actions.reject.isPending ? (
                <>
                  <Loader2 aria-hidden="true" className="animate-spin" />
                  Rejecting
                </>
              ) : (
                "Reject application"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
