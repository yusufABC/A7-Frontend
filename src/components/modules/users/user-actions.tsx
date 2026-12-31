"use client";

import {
  Loader2,
  MoreHorizontal,
  ShieldCheck,
  Snowflake,
  Trash2,
  UserCheck,
} from "lucide-react";
import { useState } from "react";
import { ChangeRoleDialog } from "@/components/modules/users/change-role-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/components/ui/toast";
import { useUserActions } from "@/hooks/user.hook";
import { getApiErrorMessage } from "@/lib/apiError";
import type { User } from "@/types";

type ConfirmAction = "suspend" | "activate" | "delete";

function getConfirmCopy(action: ConfirmAction, user: User) {
  if (action === "suspend") {
    return {
      title: `Suspend ${user.name}?`,
      description:
        "The account can't sign in or take new work until it is activated again. Existing requests, work orders, and history stay intact.",
      confirmLabel: "Suspend account",
      pendingLabel: "Suspending",
    };
  }

  if (action === "activate") {
    return {
      title: `Activate ${user.name}?`,
      description:
        "The account can sign in again with its current role and permissions.",
      confirmLabel: "Activate account",
      pendingLabel: "Activating",
    };
  }

  return {
    title: `Delete ${user.name}?`,
    description:
      "This is a soft delete: the account is blocked and hidden from active lists, while requests, work orders, invoices, and audit history are kept.",
    confirmLabel: "Delete account",
    pendingLabel: "Deleting",
  };
}

/**
 * Role, suspension, activation, and soft-delete controls. The same logic
 * renders as a compact row menu in tables or a stacked action panel on the
 * user detail page. Actions are disabled on the signed-in admin's own account.
 */
export function UserActions({
  user,
  currentUserId,
  variant = "row",
  onDeleted,
}: {
  user: User;
  currentUserId?: string;
  variant?: "row" | "panel";
  onDeleted?: () => void;
}) {
  const actions = useUserActions();
  const [roleOpen, setRoleOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(
    null,
  );

  const isSelf = currentUserId !== undefined && user.id === currentUserId;
  const isDeleted = user.status === "DELETED";
  const disabled = isSelf || isDeleted;
  const pending =
    actions.suspend.isPending ||
    actions.activate.isPending ||
    actions.remove.isPending;

  const handleSuspend = () => {
    actions.suspend.mutate(user.id, {
      onSuccess: () => {
        setConfirmAction(null);
        toast.add({
          type: "success",
          title: "Account suspended",
          description: `${user.name} can no longer sign in until the account is activated.`,
        });
      },
      onError: (error) =>
        toast.add({
          type: "error",
          title: "Can't suspend the account",
          description: getApiErrorMessage(error),
        }),
    });
  };

  const handleActivate = () => {
    actions.activate.mutate(user.id, {
      onSuccess: () => {
        setConfirmAction(null);
        toast.add({
          type: "success",
          title: "Account activated",
          description: `${user.name} can sign in again.`,
        });
      },
      onError: (error) =>
        toast.add({
          type: "error",
          title: "Can't activate the account",
          description: getApiErrorMessage(error),
        }),
    });
  };

  const handleDelete = () => {
    actions.remove.mutate(user.id, {
      onSuccess: () => {
        setConfirmAction(null);
        toast.add({
          type: "success",
          title: "Account deleted",
          description: `${user.name} is blocked and hidden from active lists. Past records remain.`,
        });
        onDeleted?.();
      },
      onError: (error) =>
        toast.add({
          type: "error",
          title: "Can't delete the account",
          description: getApiErrorMessage(error),
        }),
    });
  };

  const confirmCopy = confirmAction
    ? getConfirmCopy(confirmAction, user)
    : null;

  const confirmHandlers: Record<ConfirmAction, () => void> = {
    suspend: handleSuspend,
    activate: handleActivate,
    delete: handleDelete,
  };

  return (
    <>
      {variant === "row" ? (
        isSelf ? (
          <span className="text-xs text-muted-foreground">Current account</span>
        ) : isDeleted ? (
          <span className="text-xs text-muted-foreground">No actions</span>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label={`Actions for ${user.name}`}
              className="inline-flex size-10 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <MoreHorizontal aria-hidden="true" className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setRoleOpen(true)}>
                <ShieldCheck aria-hidden="true" />
                Change role
              </DropdownMenuItem>
              {user.status === "ACTIVE" ? (
                <DropdownMenuItem onClick={() => setConfirmAction("suspend")}>
                  <Snowflake aria-hidden="true" />
                  Suspend account
                </DropdownMenuItem>
              ) : null}
              {user.status === "SUSPENDED" ? (
                <DropdownMenuItem onClick={() => setConfirmAction("activate")}>
                  <UserCheck aria-hidden="true" />
                  Activate account
                </DropdownMenuItem>
              ) : null}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setConfirmAction("delete")}
                className="text-signal-danger data-highlighted:bg-signal-danger-surface data-highlighted:text-signal-danger"
              >
                <Trash2 aria-hidden="true" />
                Delete account
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      ) : (
        <div className="flex flex-col gap-2">
          {isSelf ? (
            <p className="rounded-md border border-border bg-surface-muted px-3 py-2 text-xs text-muted-foreground">
              You can't change the role, suspend, or delete your own account.
            </p>
          ) : null}
          {isDeleted ? (
            <p className="rounded-md border border-border bg-surface-muted px-3 py-2 text-xs text-muted-foreground">
              This account is deleted. Actions are unavailable.
            </p>
          ) : null}

          <Button
            type="button"
            variant="outline"
            className="min-h-11 justify-start"
            disabled={disabled}
            onClick={() => setRoleOpen(true)}
          >
            <ShieldCheck aria-hidden="true" />
            Change role
          </Button>

          {user.status === "ACTIVE" ? (
            <Button
              type="button"
              variant="outline"
              className="min-h-11 justify-start"
              disabled={disabled}
              onClick={() => setConfirmAction("suspend")}
            >
              <Snowflake aria-hidden="true" />
              Suspend account
            </Button>
          ) : null}

          {user.status === "SUSPENDED" ? (
            <Button
              type="button"
              variant="outline"
              className="min-h-11 justify-start"
              disabled={disabled}
              onClick={() => setConfirmAction("activate")}
            >
              <UserCheck aria-hidden="true" />
              Activate account
            </Button>
          ) : null}

          <Button
            type="button"
            variant="destructive"
            className="min-h-11 justify-start"
            disabled={disabled}
            onClick={() => setConfirmAction("delete")}
          >
            <Trash2 aria-hidden="true" />
            Delete account
          </Button>
        </div>
      )}

      <ChangeRoleDialog
        user={user}
        open={roleOpen}
        onOpenChange={setRoleOpen}
      />

      {confirmAction && confirmCopy ? (
        <Dialog
          open
          onOpenChange={(next) => {
            if (!next && !pending) setConfirmAction(null);
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{confirmCopy.title}</DialogTitle>
              <DialogDescription>{confirmCopy.description}</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setConfirmAction(null)}
                disabled={pending}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant={confirmAction === "delete" ? "destructive" : "default"}
                onClick={confirmHandlers[confirmAction]}
                disabled={pending}
              >
                {pending ? (
                  <>
                    <Loader2 aria-hidden="true" className="animate-spin" />
                    {confirmCopy.pendingLabel}
                  </>
                ) : (
                  confirmCopy.confirmLabel
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ) : null}
    </>
  );
}
