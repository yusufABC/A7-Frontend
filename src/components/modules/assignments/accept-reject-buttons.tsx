"use client";

import { Loader2 } from "lucide-react";
import { RejectAssignmentDialog } from "@/components/modules/assignments/reject-assignment-dialog";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useAssignmentActions } from "@/hooks/assignment";
import { getApiErrorMessage } from "@/lib/apiError";

export function AcceptRejectButtons({
  assignmentId,
  canRespond,
}: {
  assignmentId: string;
  canRespond: boolean;
}) {
  const { accept } = useAssignmentActions(assignmentId);

  if (!canRespond) return null;

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Button
        disabled={accept.isPending}
        onClick={() =>
          accept.mutate(undefined, {
            onSuccess: () =>
              toast.add({
                type: "success",
                title: "Assignment accepted",
                description: "The visit is now scheduled.",
              }),
            onError: (error) =>
              toast.add({
                type: "error",
                title: "Can't accept assignment",
                description: getApiErrorMessage(error),
              }),
          })
        }
      >
        {accept.isPending ? (
          <>
            <Loader2 aria-hidden="true" className="animate-spin" />
            Accepting
          </>
        ) : (
          "Accept assignment"
        )}
      </Button>
      <RejectAssignmentDialog assignmentId={assignmentId} />
    </div>
  );
}
