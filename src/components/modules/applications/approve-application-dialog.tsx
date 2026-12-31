"use client";

import { useForm } from "@tanstack/react-form";
import { CircleAlert, Loader2 } from "lucide-react";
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
import { approveTechnicianApplicationSchema } from "@/validation/technician-application.validation";

export function ApproveApplicationDialog({
  applicationId,
  applicantName,
  open,
  onOpenChange,
  onSuccess,
}: {
  applicationId: string;
  applicantName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}) {
  const actions = useTechnicianApplicationActions();
  const form = useForm({
    defaultValues: { reviewNote: "" },
    validators: {
      onSubmit: ({ value }) => {
        const parsed = approveTechnicianApplicationSchema.safeParse(value);
        return parsed.success ? undefined : parsed.error.issues;
      },
    },
    onSubmit: ({ value }) => {
      actions.approve.mutate(
        {
          id: applicationId,
          payload: value.reviewNote ? { reviewNote: value.reviewNote } : {},
        },
        {
          onSuccess: () => {
            toast.add({
              type: "success",
              title: "Application approved",
              description:
                "The applicant must log out and log in again for the technician role.",
            });
            form.reset();
            onOpenChange(false);
            onSuccess?.();
          },
          onError: (error) =>
            toast.add({
              type: "error",
              title: "Can't approve the application",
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
          <DialogTitle>Approve {applicantName}?</DialogTitle>
          <DialogDescription>
            This changes the applicant's role to TECHNICIAN and creates a
            technician profile.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-start gap-2 rounded-md border border-signal-warning/30 bg-signal-warning-surface px-3 py-3 text-sm text-signal-warning">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          The applicant must log out and log in again to receive the TECHNICIAN
          role.
        </div>
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
        >
          <form.Field name="reviewNote">
            {(field) => (
              <div>
                <label
                  htmlFor="approve-review-note"
                  className="mb-2 block text-sm font-medium text-foreground"
                >
                  Review note{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </label>
                <Textarea
                  id="approve-review-note"
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  maxLength={1000}
                  rows={4}
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  {field.state.value.length} of 1000 characters
                </p>
              </div>
            )}
          </form.Field>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={actions.approve.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={actions.approve.isPending}>
              {actions.approve.isPending ? (
                <>
                  <Loader2 aria-hidden="true" className="animate-spin" />
                  Approving
                </>
              ) : (
                "Approve application"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
