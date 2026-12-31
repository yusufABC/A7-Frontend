"use client";

import { Loader2, Trash2 } from "lucide-react";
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
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!pending) onOpenChange(next);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {service ? `Delete ${service.name}?` : "Delete service?"}
          </DialogTitle>
          <DialogDescription>
            Removed from the public catalog; existing requests keep their
            snapshot.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={pending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={pending || !service}
          >
            {pending ? (
              <>
                <Loader2 aria-hidden="true" className="animate-spin" />
                Deleting
              </>
            ) : (
              <>
                <Trash2 aria-hidden="true" />
                Delete service
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
