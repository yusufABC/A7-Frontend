"use client";

import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { useMarkAllRead } from "@/hooks/notification.hook";
import { getApiErrorMessage } from "@/lib/apiError";

/**
 * Confirmation for the backend's mark-all endpoint. The endpoint ignores the
 * current read/category filter, so the copy warns that hidden unread rows are
 * included before the user commits.
 */
export function MarkAllReadDialog({
  open,
  onOpenChange,
  unreadCount,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  unreadCount: number;
}) {
  const markAll = useMarkAllRead();

  const handleConfirm = () => {
    markAll.mutate(undefined, {
      onSuccess: () => {
        toast.add({
          type: "success",
          title: "All notifications marked as read",
          description: "Your unread badge is now clear.",
        });
        onOpenChange(false);
      },
      onError: (error) => {
        toast.add({
          type: "error",
          title: "Can't mark notifications as read",
          description: getApiErrorMessage(error),
        });
      },
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && markAll.isPending) return;
        if (nextOpen) markAll.reset();
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Mark all notifications as read?</DialogTitle>
          <DialogDescription>
            {unreadCount > 0
              ? `This marks all ${unreadCount} unread notifications as read, including ones hidden by your current filters.`
              : "This marks every unread notification as read, including ones hidden by your current filters."}{" "}
            This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose
            render={
              <Button
                type="button"
                variant="outline"
                disabled={markAll.isPending}
              />
            }
          >
            Keep unread
          </DialogClose>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={markAll.isPending}
          >
            {markAll.isPending ? (
              <>
                <Loader2 aria-hidden="true" className="animate-spin" />
                Marking as read
              </>
            ) : (
              "Mark all as read"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
