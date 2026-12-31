"use client";

import { useForm } from "@tanstack/react-form";
import { ExternalLink, Loader2, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { FormField, fieldErrorMessage } from "@/components/form/field";
import { ChipInput } from "@/components/modules/technicians/chip-input";
import {
  joinPreferredHours,
  splitPreferredHours,
} from "@/components/modules/technicians/preferred-hours";
import {
  buildTechnicianProfileUpdate,
  hasTechnicianProfileChanges,
  technicianProfileFormDefaults,
} from "@/components/modules/technicians/technician-profile-values";
import { WorkingDaysPicker } from "@/components/modules/technicians/working-days-picker";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Sheet } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useTechnicianActions } from "@/hooks/technician";
import { getApiErrorMessage } from "@/lib/apiError";
import type { AdminTechnicianListItem } from "@/types";
import { technicianApplicationSchema } from "@/validation/technician-application.validation";

export function AdminTechnicianSheet({
  technician,
  open,
  onOpenChange,
}: {
  technician: AdminTechnicianListItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  if (!technician) return null;

  // Keyed by id so the form starts from fresh defaults for each technician.
  return (
    <AdminTechnicianSheetForm
      key={technician.id}
      technician={technician}
      open={open}
      onOpenChange={onOpenChange}
    />
  );
}

function AdminTechnicianSheetForm({
  technician,
  open,
  onOpenChange,
}: {
  technician: AdminTechnicianListItem;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const actions = useTechnicianActions();

  const form = useForm({
    defaultValues: technicianProfileFormDefaults(technician),
    validators: {
      onSubmit: ({ value }) => {
        const parsed = technicianApplicationSchema
          .superRefine((data, ctx) => {
            if (technician.preferredHours && !data.preferredHours?.trim()) {
              ctx.addIssue({
                code: "custom",
                path: ["preferredHours"],
                message:
                  "Preferred hours can't be removed. Enter a start and end time instead.",
              });
            }
          })
          .safeParse(value);
        return parsed.success ? undefined : parsed.error.issues;
      },
    },
    onSubmit: ({ value }) => {
      const payload = buildTechnicianProfileUpdate(value, technician);
      if (Object.keys(payload).length === 0) return;

      actions.adminUpdate.mutate(
        { id: technician.id, payload },
        {
          onSuccess: () => {
            toast.add({
              type: "success",
              title: "Technician updated",
              description: "The profile changes are saved.",
            });
            onOpenChange(false);
          },
          onError: (error) =>
            toast.add({
              type: "error",
              title: "Can't update the technician",
              description: getApiErrorMessage(error),
            }),
        },
      );
    },
  });

  return (
    <>
      <Sheet
        open={open}
        onOpenChange={onOpenChange}
        title={`Edit ${technician.user.name}`}
        description="Technician profile editing and soft-delete actions"
        className="w-[min(34rem,94vw)] overflow-y-auto"
      >
        <div className="border-b border-border px-5 py-5 pr-14">
          <p className="text-xs text-muted-foreground">Technician</p>
          <h2 className="mt-1 text-lg font-semibold text-foreground">
            {technician.user.name}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {technician.user.email}
          </p>
          <Link
            href={`/technicians/${technician.id}`}
            target="_blank"
            className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-foreground underline-offset-4 hover:underline"
          >
            Open public profile
            <ExternalLink aria-hidden="true" className="size-4" />
          </Link>
        </div>

        <form
          noValidate
          aria-busy={actions.adminUpdate.isPending}
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
          className="space-y-5 px-5 py-5"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <form.Field name="professionalTitle">
              {(field) => {
                const error = field.state.meta.isTouched
                  ? fieldErrorMessage(field.state.meta.errors)
                  : undefined;
                return (
                  <FormField
                    id="admin-profile-title"
                    label="Professional title"
                    error={error}
                  >
                    {(aria) => (
                      <Input
                        id="admin-profile-title"
                        value={field.state.value}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        onBlur={field.handleBlur}
                        {...aria}
                      />
                    )}
                  </FormField>
                );
              }}
            </form.Field>

            <form.Field name="yearsOfExperience">
              {(field) => {
                const error = field.state.meta.isTouched
                  ? fieldErrorMessage(field.state.meta.errors)
                  : undefined;
                return (
                  <FormField
                    id="admin-profile-experience"
                    label="Years of experience"
                    error={error}
                  >
                    {(aria) => (
                      <Input
                        id="admin-profile-experience"
                        type="number"
                        min="0"
                        step="1"
                        value={field.state.value}
                        onChange={(event) =>
                          field.handleChange(Number(event.target.value))
                        }
                        onBlur={field.handleBlur}
                        {...aria}
                      />
                    )}
                  </FormField>
                );
              }}
            </form.Field>
          </div>

          <form.Field name="bio">
            {(field) => {
              const error = field.state.meta.isTouched
                ? fieldErrorMessage(field.state.meta.errors)
                : undefined;
              return (
                <FormField
                  id="admin-profile-bio"
                  label="Bio (optional)"
                  hint="Up to 2,000 characters"
                  error={error}
                >
                  {(aria) => (
                    <Textarea
                      id="admin-profile-bio"
                      rows={4}
                      maxLength={2000}
                      value={field.state.value}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      onBlur={field.handleBlur}
                      {...aria}
                    />
                  )}
                </FormField>
              );
            }}
          </form.Field>

          <form.Field name="skills">
            {(field) => {
              const error = field.state.meta.isTouched
                ? fieldErrorMessage(field.state.meta.errors)
                : undefined;
              return (
                <ChipInput
                  id="admin-profile-skills"
                  label="Skills"
                  values={field.state.value}
                  onChange={field.handleChange}
                  error={error}
                  placeholder="Add a skill, then press Enter"
                />
              );
            }}
          </form.Field>

          <form.Field name="serviceAreas">
            {(field) => {
              const error = field.state.meta.isTouched
                ? fieldErrorMessage(field.state.meta.errors)
                : undefined;
              return (
                <ChipInput
                  id="admin-profile-areas"
                  label="Service areas"
                  values={field.state.value}
                  onChange={field.handleChange}
                  error={error}
                  placeholder="Add an area, then press Enter"
                />
              );
            }}
          </form.Field>

          <form.Field name="workingDays">
            {(field) => (
              <WorkingDaysPicker
                value={field.state.value}
                onChange={field.handleChange}
              />
            )}
          </form.Field>

          <form.Field name="preferredHours">
            {(field) => {
              const [start, end] = splitPreferredHours(field.state.value);
              const error = field.state.meta.isTouched
                ? fieldErrorMessage(field.state.meta.errors)
                : undefined;
              return (
                <div className="grid gap-3 sm:grid-cols-2">
                  <FormField
                    id="admin-profile-start"
                    label="Start time"
                    error={error}
                  >
                    {() => (
                      <Input
                        id="admin-profile-start"
                        type="time"
                        value={start}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(
                            joinPreferredHours(event.target.value, end),
                          )
                        }
                      />
                    )}
                  </FormField>
                  <FormField id="admin-profile-end" label="End time">
                    {() => (
                      <Input
                        id="admin-profile-end"
                        type="time"
                        value={end}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(
                            joinPreferredHours(start, event.target.value),
                          )
                        }
                      />
                    )}
                  </FormField>
                </div>
              );
            }}
          </form.Field>

          <div className="flex flex-col-reverse gap-2 border-t border-border pt-5 sm:flex-row sm:justify-between">
            <Button
              type="button"
              variant="destructive"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 aria-hidden="true" />
              Soft delete
            </Button>
            <form.Subscribe
              selector={(state) =>
                hasTechnicianProfileChanges(state.values, technician)
              }
            >
              {(hasChanges) => (
                <Button
                  type="submit"
                  disabled={!hasChanges || actions.adminUpdate.isPending}
                >
                  {actions.adminUpdate.isPending ? (
                    <>
                      <Loader2 aria-hidden="true" className="animate-spin" />
                      Saving
                    </>
                  ) : (
                    "Save profile"
                  )}
                </Button>
              )}
            </form.Subscribe>
          </div>
        </form>
      </Sheet>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Soft delete {technician.user.name}?</DialogTitle>
            <DialogDescription>
              Past jobs and audit history remain. The technician disappears from
              active lists and public pages.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteOpen(false)}
              disabled={actions.adminUpdate.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={actions.adminUpdate.isPending}
              onClick={() =>
                actions.adminUpdate.mutate(
                  { id: technician.id, payload: { isDeleted: true } },
                  {
                    onSuccess: () => {
                      setDeleteOpen(false);
                      onOpenChange(false);
                      toast.add({
                        type: "success",
                        title: "Technician deleted",
                        description:
                          "Past jobs remain available. The profile is removed from active lists.",
                      });
                    },
                    onError: (error) =>
                      toast.add({
                        type: "error",
                        title: "Can't delete the technician",
                        description: getApiErrorMessage(error),
                      }),
                  },
                )
              }
            >
              {actions.adminUpdate.isPending ? (
                <>
                  <Loader2 aria-hidden="true" className="animate-spin" />
                  Deleting
                </>
              ) : (
                "Soft delete technician"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
