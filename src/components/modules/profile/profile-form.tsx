"use client";

import { useForm } from "@tanstack/react-form";
import { Loader2, Save } from "lucide-react";
import { FormField, fieldErrorMessage } from "@/components/form/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { useUpdateProfile } from "@/hooks/user.hook";
import { getApiErrorMessage } from "@/lib/apiError";
import type { UpdateProfilePayload, User } from "@/types";
import { updateProfileSchema } from "@/validation/user.validation";

interface ProfileValues {
  name: string;
  phone: string;
}

function profileDefaults(user: User): ProfileValues {
  return { name: user.name, phone: user.phone ?? "" };
}

function hasProfileChanges(values: ProfileValues, user: User): boolean {
  const nameChanged = values.name.trim() !== user.name;
  const phone = values.phone.trim();
  const phoneChanged = phone !== "" && phone !== (user.phone ?? "");
  return nameChanged || phoneChanged;
}

export function ProfileForm({ user }: { user: User }) {
  const updateProfile = useUpdateProfile();
  const form = useForm({
    defaultValues: profileDefaults(user),
    validators: {
      onSubmit: ({ value }) => {
        const parsed = updateProfileSchema
          .superRefine((data, ctx) => {
            if (user.phone && data.phone === "") {
              ctx.addIssue({
                code: "custom",
                path: ["phone"],
                message:
                  "Phone can't be removed. Enter a new number to replace it.",
              });
            }
          })
          .safeParse(value);
        return parsed.success ? undefined : parsed.error.issues;
      },
    },
    onSubmit: ({ value }) => {
      const parsed = updateProfileSchema.safeParse(value);
      if (!parsed.success) return;

      const payload: UpdateProfilePayload = {};
      if (parsed.data.name !== user.name) payload.name = parsed.data.name;
      if (
        parsed.data.phone !== "" &&
        parsed.data.phone !== (user.phone ?? "")
      ) {
        payload.phone = parsed.data.phone;
      }
      if (Object.keys(payload).length === 0) return;

      updateProfile.mutate(payload, {
        onSuccess: () => {
          toast.add({
            type: "success",
            title: "Profile saved",
            description: "Your name and phone number are updated.",
          });
        },
        onError: (error) =>
          toast.add({
            type: "error",
            title: "Can't save your profile",
            description: getApiErrorMessage(error),
          }),
      });
    },
  });

  return (
    <form
      noValidate
      aria-busy={updateProfile.isPending}
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
      className="space-y-5"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <form.Field name="name">
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;
            return (
              <FormField id="profile-name" label="Full name" error={error}>
                {(aria) => (
                  <Input
                    id="profile-name"
                    autoComplete="name"
                    maxLength={100}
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

        <form.Field name="phone">
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;
            return (
              <FormField
                id="profile-phone"
                label="Phone (optional)"
                hint={
                  user.phone
                    ? "Enter a new number to replace the current one. Existing numbers can't be removed."
                    : "Include the country code when needed, for example +880 1712-345678."
                }
                error={error}
              >
                {(aria) => (
                  <Input
                    id="profile-phone"
                    type="tel"
                    autoComplete="tel"
                    maxLength={20}
                    placeholder="+880 1712-345678"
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
      </div>

      <form.Subscribe
        selector={(state) => hasProfileChanges(state.values, user)}
      >
        {(hasChanges) => (
          <div className="flex justify-end border-t border-border pt-4">
            <Button
              type="submit"
              disabled={!hasChanges || updateProfile.isPending}
              className="min-h-11"
            >
              {updateProfile.isPending ? (
                <>
                  <Loader2 aria-hidden="true" className="animate-spin" />
                  Saving
                </>
              ) : (
                <>
                  <Save aria-hidden="true" />
                  Save profile
                </>
              )}
            </Button>
          </div>
        )}
      </form.Subscribe>
    </form>
  );
}
