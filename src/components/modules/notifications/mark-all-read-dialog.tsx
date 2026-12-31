"use client";

import { ConfirmDialog } from "@/components/common/confirm-dialog";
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
    <ConfirmDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) markAll.reset();
        onOpenChange(nextOpen);
      }}
      title="Mark all notifications as read?"
      description={
        <>
          {unreadCount > 0
            ? `This marks all ${unreadCount} unread notifications as read, including ones hidden by your current filters.`
            : "This marks every unread notification as read, including ones hidden by your current filters."}{" "}
          This action cannot be undone.
        </>
      }
      confirmLabel="Mark all as read"
      cancelLabel="Keep unread"
      pendingLabel="Marking as read"
      onConfirm={handleConfirm}
      isPending={markAll.isPending}
    />
  );
}
