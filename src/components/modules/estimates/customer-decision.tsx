"use client";

import { useState } from "react";
import { RevisionRequestDialog } from "@/components/modules/estimates/revision-request-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { useEstimateActions } from "@/hooks/estimate.hook";
import { getApiErrorMessage } from "@/lib/apiError";
import type { WorkOrderEstimate } from "@/types/estimate.type";

export function CustomerDecision({
  estimate,
  workOrderId,
  hasPreviousVersions,
}: {
  estimate: WorkOrderEstimate;
  workOrderId: string;
  hasPreviousVersions: boolean;
}) {
  const actions = useEstimateActions(workOrderId);
  const [revisionOpen, setRevisionOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const busy =
    actions.approve.isPending ||
    actions.revision.isPending ||
    actions.reject.isPending;

  const approve = () => {
    actions.approve.mutate(estimate.id, {
      onSuccess: () =>
        toast.add({
          type: "success",
          title: "Estimate approved",
          description: "The work order has been updated.",
        }),
      onError: (error) =>
        toast.add({
          type: "error",
          title: "Can't approve this estimate",
          description: getApiErrorMessage(error),
        }),
    });
  };

  const reject = () => {
    actions.reject.mutate(estimate.id, {
      onSuccess: () => {
        toast.add({
          type: "success",
          title: "Estimate rejected",
          description: "The work order has been updated.",
        });
        setRejectOpen(false);
      },
      onError: (error) =>
        toast.add({
          type: "error",
          title: "Can't reject this estimate",
          description: getApiErrorMessage(error),
        }),
    });
  };

  return (
    <div className="mt-4 border-t border-border pt-4">
      <p className="mb-3 text-sm font-medium text-foreground">
        Action required
      </p>
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <Button onClick={approve} disabled={busy} className="min-h-11">
          {actions.approve.isPending ? "Approving…" : "Approve estimate"}
        </Button>
        <Button
          variant="outline"
          onClick={() => setRevisionOpen(true)}
          disabled={busy}
          className="min-h-11"
        >
          Request revision
        </Button>
        <Button
          variant="destructive"
          onClick={() => setRejectOpen(true)}
          disabled={busy}
          className="min-h-11"
        >
          Reject estimate
        </Button>
      </div>
      <RevisionRequestDialog
        estimateId={estimate.id}
        workOrderId={workOrderId}
        open={revisionOpen}
        onOpenChange={setRevisionOpen}
      />
      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject this estimate?</DialogTitle>
            <DialogDescription>
              {hasPreviousVersions
                ? "If work has not started, rejecting this estimate will close the work order with no work performed. If work has started, the work order will remain in progress."
                : "Rejecting this estimate will close the work order with no work performed. You can't undo this decision."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setRejectOpen(false)}
              disabled={busy}
              className="min-h-11"
            >
              Keep estimate
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={reject}
              disabled={busy}
              className="min-h-11"
            >
              {actions.reject.isPending ? "Rejecting…" : "Reject estimate"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
