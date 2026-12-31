"use client";

import { useForm } from "@tanstack/react-form";
import { Loader2, Save } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useTechnicianActions } from "@/hooks/technician/use-technician-actions";
import { getApiErrorMessage } from "@/lib/apiError";
import type { MyTechnicianProfileSummary } from "@/types";
import { technicianApplicationSchema } from "@/validation/technician-application.validation";

export function TechnicianProfileForm({
  profile,
}: {
  profile: MyTechnicianProfileSummary;
}) {
  const actions = useTechnicianActions();
  const form = useForm({
    defaultValues: technicianProfileFormDefaults(profile),
    validators: {
      onSubmit: ({ value }) => {
        const parsed = technicianApplicationSchema
          .partial()
          .superRefine((data, ctx) => {
            if (profile.preferredHours && !data.preferredHours?.trim()) {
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
      const payload = buildTechnicianProfileUpdate(value, profile);
      if (Object.keys(payload).length === 0) return;

      actions.updateProfile.mutate(payload, {
        onSuccess: () => {
          toast.add({
            type: "success",
            title: "Profile saved",
            description: "Your professional profile is updated.",
          });
        },
        onError: (error) =>
          toast.add({
            type: "error",
            title: "Can't save the profile",
            description: getApiErrorMessage(error),
          }),
      });
    },
  });

  return (
    <form
      noValidate
      aria-busy={actions.updateProfile.isPending}
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
      className="space-y-5"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <form.Field name="professionalTitle">
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;
            return (
              <FormField
                id="profile-title"
                label="Professional title"
                error={error}
              >
                {(aria) => (
                  <Input
                    id="profile-title"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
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
                id="profile-experience"
                label="Years of experience"
                error={error}
              >
                {(aria) => (
                  <Input
                    id="profile-experience"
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
        {(field) => (
          <FormField
            id="profile-bio"
            label="Bio (optional)"
            hint="Up to 2,000 characters"
          >
            {() => (
              <Textarea
                id="profile-bio"
                rows={5}
                maxLength={2000}
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
              />
            )}
          </FormField>
        )}
      </form.Field>

      <form.Field name="skills">
        {(field) => {
          const error = field.state.meta.isTouched
            ? fieldErrorMessage(field.state.meta.errors)
            : undefined;
          return (
            <ChipInput
              id="profile-skills"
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
              id="profile-areas"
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
                id="profile-hours-start"
                label="Start time"
                error={error}
              >
                {() => (
                  <Input
                    id="profile-hours-start"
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
              <FormField id="profile-hours-end" label="End time">
                {() => (
                  <Input
                    id="profile-hours-end"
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

      <form.Subscribe
        selector={(state) => hasTechnicianProfileChanges(state.values, profile)}
      >
        {(hasChanges) => (
          <div className="flex justify-end border-t border-border pt-4">
            <Button
              type="submit"
              disabled={!hasChanges || actions.updateProfile.isPending}
              className="min-h-11"
            >
              {actions.updateProfile.isPending ? (
                <>
                  <Loader2 aria-hidden="true" className="animate-spin" />
                  Saving
                </>
              ) : (
                <>
                  <Save aria-hidden="true" />
                  Save changes
                </>
              )}
            </Button>
          </div>
        )}
      </form.Subscribe>
    </form>
  );
}
