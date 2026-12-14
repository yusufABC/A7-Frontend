"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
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
import { useAssignmentActions } from "@/hooks/assignment";
import { getApiErrorMessage } from "@/lib/apiError";

export function RejectAssignmentDialog({
  assignmentId,
}: {
  assignmentId: string;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const { reject } = useAssignmentActions(assignmentId);

  const submit = () => {
    const value = reason.trim();
    if (!value) {
      setError("Enter a reason for rejecting this assignment.");
      return;
    }
    if (value.length > 500) {
      setError("The reason must be 500 characters or fewer.");
      return;
    }

    setError("");
    reject.mutate(value, {
      onSuccess: () => {
        toast.add({
          type: "success",
          title: "Assignment rejected",
          description: "The dispatcher can now assign another technician.",
        });
        setReason("");
        setOpen(false);
      },
      onError: (mutationError) => {
        toast.add({
          type: "error",
          title: "Can't reject assignment",
          description: getApiErrorMessage(mutationError),
        });
      },
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!reject.isPending) {
          setOpen(nextOpen);
          if (!nextOpen) setError("");
        }
      }}
    >
      <DialogTrigger
        render={<Button variant="outline" disabled={reject.isPending} />}
      >
        Reject assignment
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reject this assignment?</DialogTitle>
          <DialogDescription>
            Give the dispatcher a reason so they can arrange another technician.
          </DialogDescription>
        </DialogHeader>
        <div>
          <label
            htmlFor="assignment-rejection-reason"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Reason <span aria-hidden="true">*</span>
          </label>
          <Textarea
            id="assignment-rejection-reason"
            aria-describedby={
              error ? "assignment-rejection-error" : "assignment-rejection-hint"
            }
            aria-invalid={Boolean(error)}
            maxLength={500}
            rows={4}
            value={reason}
            onChange={(event) => {
              setReason(event.target.value);
              if (error) setError("");
            }}
          />
          <p
            id={
              error ? "assignment-rejection-error" : "assignment-rejection-hint"
            }
            className={
              error
                ? "mt-1 text-sm text-signal-danger"
                : "mt-1 text-xs text-muted-foreground"
            }
            role={error ? "alert" : undefined}
          >
            {error || `${reason.trim().length}/500 characters`}
          </p>
        </div>
        <DialogFooter>
          <DialogClose
            render={<Button variant="outline" disabled={reject.isPending} />}
          >
            Keep assignment
          </DialogClose>
          <Button
            onClick={submit}
            disabled={reject.isPending}
            variant="destructive"
          >
            {reject.isPending ? (
              <>
                <Loader2 aria-hidden="true" className="animate-spin" />
                Rejecting
              </>
            ) : (
              "Reject assignment"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
