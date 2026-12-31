"use client";

import { useForm } from "@tanstack/react-form";
import { CircleAlert, Loader2 } from "lucide-react";
import { FormField, fieldErrorMessage } from "@/components/form/field";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { useUserActions } from "@/hooks/user.hook";
import { getApiErrorMessage } from "@/lib/apiError";
import { ROLE_LABELS, ROLES, type Role, type User } from "@/types";
import { updateUserRoleSchema } from "@/validation/user.validation";

const ROLE_ITEMS = ROLES.map((role) => ({
  value: role,
  label: ROLE_LABELS[role],
}));

/**
 * Admin role change. The backend may reject changes for users with active
 * assignments; that message is surfaced through the error toast.
 */
export function ChangeRoleDialog({
  user,
  open,
  onOpenChange,
}: {
  user: User;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        {open ? (
          <ChangeRoleForm
            key={`${user.id}:${user.role}`}
            user={user}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function ChangeRoleForm({
  user,
  onClose,
}: {
  user: User;
  onClose: () => void;
}) {
  const actions = useUserActions();
  const form = useForm({
    defaultValues: { role: user.role as Role },
    validators: {
      onSubmit: ({ value }) => {
        const parsed = updateUserRoleSchema.safeParse(value);
        return parsed.success ? undefined : parsed.error.issues;
      },
    },
    onSubmit: ({ value }) => {
      const parsed = updateUserRoleSchema.safeParse(value);
      if (!parsed.success || parsed.data.role === user.role) return;

      actions.changeRole.mutate(
        { id: user.id, payload: { role: parsed.data.role } },
        {
          onSuccess: () => {
            toast.add({
              type: "success",
              title: "Role changed",
              description: `${user.name} is now ${ROLE_LABELS[parsed.data.role]}. They must sign in again for the new role to apply.`,
            });
            onClose();
          },
          onError: (error) =>
            toast.add({
              type: "error",
              title: "Can't change the role",
              description: getApiErrorMessage(error),
            }),
        },
      );
    },
  });

  return (
    <>
      <DialogHeader>
        <DialogTitle>Change role for {user.name}</DialogTitle>
        <DialogDescription>
          The account keeps its data. The new role decides what the user can
          open after signing in again.
        </DialogDescription>
      </DialogHeader>

      <div className="flex items-start gap-2 rounded-md border border-signal-warning/30 bg-signal-warning-surface px-3 py-2.5 text-sm text-signal-warning">
        <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        The user must sign out and sign in again for the new role to apply.
      </div>

      <form
        noValidate
        aria-busy={actions.changeRole.isPending}
        onSubmit={(event) => {
          event.preventDefault();
          void form.handleSubmit();
        }}
        className="flex flex-col gap-4"
      >
        <form.Field name="role">
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;
            return (
              <FormField id="change-role-select" label="New role" error={error}>
                {(aria) => (
                  <Select
                    items={ROLE_ITEMS}
                    value={field.state.value}
                    onValueChange={(value) => {
                      if (value) field.handleChange(value as Role);
                    }}
                    disabled={actions.changeRole.isPending}
                  >
                    <SelectTrigger
                      id="change-role-select"
                      className="w-full"
                      aria-describedby={aria["aria-describedby"]}
                      aria-invalid={aria["aria-invalid"]}
                      onBlur={field.handleBlur}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLE_ITEMS.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </FormField>
            );
          }}
        </form.Field>

        <form.Subscribe selector={(state) => state.values.role === user.role}>
          {(isSameRole) => (
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={actions.changeRole.isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSameRole || actions.changeRole.isPending}
              >
                {actions.changeRole.isPending ? (
                  <>
                    <Loader2 aria-hidden="true" className="animate-spin" />
                    Changing role
                  </>
                ) : (
                  "Change role"
                )}
              </Button>
            </DialogFooter>
          )}
        </form.Subscribe>
      </form>
    </>
  );
}
