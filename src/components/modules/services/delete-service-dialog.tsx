"use client";

import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { toast } from "@/components/ui/toast";
import { useServiceActions } from "@/hooks/service/use-admin-services";
import { getApiErrorMessage } from "@/lib/apiError";
import type { Service } from "@/types";

/** Soft-delete confirmation; the backend hides the row from the public catalog. */
export function DeleteServiceDialog({
  service,
  open,
  onOpenChange,
}: {
  service: Service | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const actions = useServiceActions();
  const pending = actions.remove.isPending;

  const handleDelete = () => {
    if (!service) return;

    actions.remove.mutate(service.id, {
      onSuccess: () => {
        toast.add({
          type: "success",
          title: "Service deleted",
          description: `${service.name} is removed from the public catalog.`,
        });
        onOpenChange(false);
      },
      onError: (error) =>
        toast.add({
          type: "error",
          title: "Can't delete the service",
          description: getApiErrorMessage(error),
        }),
    });
  };

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={service ? `Delete ${service.name}?` : "Delete service?"}
      description="Removed from the public catalog; existing requests keep their snapshot."
      confirmLabel="Delete service"
      pendingLabel="Deleting"
      onConfirm={handleDelete}
      isPending={pending}
      tone="destructive"
    />
  );
}
