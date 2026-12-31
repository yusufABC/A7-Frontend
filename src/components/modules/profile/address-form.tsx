"use client";

import { useForm } from "@tanstack/react-form";
import { Loader2, Save } from "lucide-react";
import {
  FormAlert,
  FormField,
  fieldErrorMessage,
} from "@/components/form/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { useUpdateAddress } from "@/hooks/user.hook";
import { getApiErrorMessage } from "@/lib/apiError";
import type { UpdateAddressPayload, User } from "@/types";
import { updateAddressSchema } from "@/validation/user.validation";

interface AddressValues {
  addressLine: string;
  city: string;
  district: string;
  postalCode: string;
}

const ADDRESS_FIELDS: {
  name: keyof AddressValues;
  label: string;
  maxLength: number;
}[] = [
  { name: "addressLine", label: "Address line", maxLength: 255 },
  { name: "city", label: "City", maxLength: 100 },
  { name: "district", label: "District", maxLength: 100 },
  { name: "postalCode", label: "Postal code", maxLength: 20 },
];

function addressDefaults(user: User): AddressValues {
  return {
    addressLine: user.addressLine ?? "",
    city: user.city ?? "",
    district: user.district ?? "",
    postalCode: user.postalCode ?? "",
  };
}

function hasAddressChanges(values: AddressValues, user: User): boolean {
  return (
    (values.addressLine.trim() !== "" &&
      values.addressLine.trim() !== (user.addressLine ?? "")) ||
    (values.city.trim() !== "" && values.city.trim() !== (user.city ?? "")) ||
    (values.district.trim() !== "" &&
      values.district.trim() !== (user.district ?? "")) ||
    (values.postalCode.trim() !== "" &&
      values.postalCode.trim() !== (user.postalCode ?? ""))
  );
}

function hasAnyAddress(user: User): boolean {
  return Boolean(
    user.addressLine || user.city || user.district || user.postalCode,
  );
}

export function AddressForm({ user }: { user: User }) {
  const updateAddress = useUpdateAddress();
  const form = useForm({
    defaultValues: addressDefaults(user),
    validators: {
      onSubmit: ({ value }) => {
        const parsed = updateAddressSchema
          .superRefine((data, ctx) => {
            for (const field of ADDRESS_FIELDS) {
              const current = user[field.name] ?? "";
              if (current !== "" && data[field.name] === "") {
                ctx.addIssue({
                  code: "custom",
                  path: [field.name],
                  message: `${field.label} can't be cleared. Enter a new value to replace it.`,
                });
              }
            }
          })
          .safeParse(value);
        return parsed.success ? undefined : parsed.error.issues;
      },
    },
    onSubmit: ({ value }) => {
      const parsed = updateAddressSchema.safeParse(value);
      if (!parsed.success) return;

      const payload: UpdateAddressPayload = {};
      for (const field of ADDRESS_FIELDS) {
        const next = parsed.data[field.name];
        const current = user[field.name] ?? "";
        if (next !== "" && next !== current) {
          payload[field.name] = next;
        }
      }
      if (Object.keys(payload).length === 0) return;

      updateAddress.mutate(payload, {
        onSuccess: () => {
          toast.add({
            type: "success",
            title: "Address saved",
            description: "Your service address is updated.",
          });
        },
        onError: (error) =>
          toast.add({
            type: "error",
            title: "Can't save the address",
            description: getApiErrorMessage(error),
          }),
      });
    },
  });

  return (
    <form
      noValidate
      aria-busy={updateAddress.isPending}
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
      className="space-y-5"
    >
      {!hasAnyAddress(user) ? (
        <FormAlert>
          No address on file yet. Add at least one field and save so service
          requests can use it.
        </FormAlert>
      ) : null}

      <form.Field name="addressLine">
        {(field) => {
          const error = field.state.meta.isTouched
            ? fieldErrorMessage(field.state.meta.errors)
            : undefined;
          return (
            <FormField
              id="profile-address-line"
              label="Address line"
              error={error}
            >
              {(aria) => (
                <Input
                  id="profile-address-line"
                  autoComplete="street-address"
                  maxLength={255}
                  placeholder="House 12, Road 4, Dhanmondi"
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

      <div className="grid gap-4 sm:grid-cols-3">
        <form.Field name="city">
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;
            return (
              <FormField id="profile-city" label="City" error={error}>
                {(aria) => (
                  <Input
                    id="profile-city"
                    autoComplete="address-level2"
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

        <form.Field name="district">
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;
            return (
              <FormField id="profile-district" label="District" error={error}>
                {(aria) => (
                  <Input
                    id="profile-district"
                    autoComplete="address-level1"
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

        <form.Field name="postalCode">
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;
            return (
              <FormField
                id="profile-postal-code"
                label="Postal code"
                error={error}
              >
                {(aria) => (
                  <Input
                    id="profile-postal-code"
                    autoComplete="postal-code"
                    maxLength={20}
                    inputMode="numeric"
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
        selector={(state) => hasAddressChanges(state.values, user)}
      >
        {(hasChanges) => (
          <div className="flex justify-end border-t border-border pt-4">
            <Button
              type="submit"
              disabled={!hasChanges || updateAddress.isPending}
              className="min-h-11"
            >
              {updateAddress.isPending ? (
                <>
                  <Loader2 aria-hidden="true" className="animate-spin" />
                  Saving
                </>
              ) : (
                <>
                  <Save aria-hidden="true" />
                  Save address
                </>
              )}
            </Button>
          </div>
        )}
      </form.Subscribe>
    </form>
  );
}
