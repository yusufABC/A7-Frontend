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
import {
  useApproveServiceRequest,
  useDeclineServiceRequest,
} from "@/hooks/service-request";
import { getApiErrorMessage } from "@/lib/apiError";
import { formatMoney } from "@/lib/format";
import type { ServiceRequestDetail } from "@/types";
import {
  declineServiceRequestSchema,
  MAX_REASON_LENGTH,
} from "@/validation/service-request.validation";

/**
 * Review actions for a request that is still pending. Approving creates the
 * work order, so it is confirmed; declining needs a written reason. Both
 * dialogs stay open on failure and show the server message.
 */
export function ReviewRequestPanel({
  request,
}: {
  request: ServiceRequestDetail;
}) {
  const [approveOpen, setApproveOpen] = useState(false);
  const [declineOpen, setDeclineOpen] = useState(false);
  const approveMutation = useApproveServiceRequest(request.id);
  const declineMutation = useDeclineServiceRequest(request.id);

  const declineForm = useForm({
    defaultValues: { reason: "" },
    validators: { onSubmit: declineServiceRequestSchema },
    onSubmit: ({ value }) => {
      declineMutation.mutate(value.reason, {
        onSuccess: () => {
          toast.add({
            type: "success",
            title: "Request declined",
            description: "The customer can see the request is declined.",
          });
          declineForm.reset();
          setDeclineOpen(false);
        },
        onError: (error) => {
          toast.add({
            type: "error",
            title: "Can't decline this request",
            description: getApiErrorMessage(error),
          });
        },
      });
    },
  });

  return (
    <div className="rounded-lg border border-border bg-surface p-5">
      <h2 className="text-md font-semibold text-foreground">Review</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Approval opens a work order and moves the request to assignment.
        Declining ends it.
      </p>

      <dl className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-xs font-medium text-muted-foreground">
            Customer
          </dt>
          <dd className="max-w-44 truncate text-sm text-foreground">
            {request.customer.name}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-xs font-medium text-muted-foreground">
            Price snapshot
          </dt>
          <dd className="font-mono text-sm tabular-nums text-foreground">
            {formatMoney(request.basePriceSnapshot)}
          </dd>
        </div>
      </dl>

      <div className="mt-5 flex flex-col gap-2">
        <Dialog open={approveOpen} onOpenChange={setApproveOpen}>
          <DialogTrigger render={<Button type="button" className="w-full" />}>
            Approve request
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Approve this request?</DialogTitle>
              <DialogDescription>
                A work order opens for {request.serviceNameSnapshot} and the
                request moves to assignment. The customer is notified.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button type="button" variant="outline" />}>
                Go back
              </DialogClose>
              <Button
                type="button"
                disabled={approveMutation.isPending}
                onClick={() =>
                  approveMutation.mutate(undefined, {
                    onSuccess: () => {
                      toast.add({
                        type: "success",
                        title: "Request approved",
                        description: "A work order is ready for assignment.",
                      });
                      setApproveOpen(false);
                    },
                    onError: (error) => {
                      toast.add({
                        type: "error",
                        title: "Can't approve this request",
                        description: getApiErrorMessage(error),
                      });
                    },
                  })
                }
              >
                {approveMutation.isPending ? (
                  <>
                    <Loader2 aria-hidden="true" className="animate-spin" />
                    Approving
                  </>
                ) : (
                  "Approve request"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={declineOpen} onOpenChange={setDeclineOpen}>
          <DialogTrigger
            render={
              <Button
                type="button"
                variant="outline"
                className="w-full border-border-strong text-signal-danger hover:bg-signal-danger-surface"
              />
            }
          >
            Decline request
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Decline this request?</DialogTitle>
              <DialogDescription>
                No work order is created. The reason is required and the
                customer can read it.
              </DialogDescription>
            </DialogHeader>

            <form
              noValidate
              aria-busy={declineMutation.isPending}
              onSubmit={(event) => {
                event.preventDefault();
                declineForm.handleSubmit();
              }}
              className="flex flex-col gap-4"
            >
              <declineForm.Field
                name="reason"
                validators={{
                  onBlur: declineServiceRequestSchema.shape.reason,
                }}
              >
                {(field) => {
                  const error = field.state.meta.isTouched
                    ? fieldErrorMessage(field.state.meta.errors)
                    : undefined;

                  return (
                    <FormField
                      id="decline-reason"
                      label="Reason"
                      hint="For example: outside our service area, or the scope needs a site survey."
                      error={error}
                    >
                      {(aria) => (
                        <>
                          <Textarea
                            id="decline-reason"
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
              </declineForm.Field>

              <DialogFooter>
                <DialogClose
                  render={<Button type="button" variant="outline" />}
                >
                  Keep pending
                </DialogClose>
                <Button
                  type="submit"
                  variant="destructive"
                  disabled={declineMutation.isPending}
                >
                  {declineMutation.isPending ? (
                    <>
                      <Loader2 aria-hidden="true" className="animate-spin" />
                      Declining
                    </>
                  ) : (
                    "Decline request"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
