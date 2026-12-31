"use client";

import { useForm } from "@tanstack/react-form";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import {
  FormAlert,
  FormField,
  fieldErrorMessage,
} from "@/components/form/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useServiceActions } from "@/hooks/service/use-admin-services";
import { getApiErrorMessage } from "@/lib/apiError";
import type { Service } from "@/types";
import {
  buildCreateServicePayload,
  buildUpdateServicePayload,
  hasServiceChanges,
  serviceFormDefaults,
  serviceFormSchema,
  updateServiceSchema,
} from "@/validation/service.validation";

/**
 * Create/edit sheet for a catalog service. The form can only be opened for
 * non-deleted services; the backend rejects updates on deleted rows with 404.
 */
export function ServiceFormSheet({
  open,
  onOpenChange,
  service,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service: Service | null;
}) {
  const title = service ? `Edit ${service.name}` : "Add service";

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={
        service
          ? "Update catalog pricing, duration, or availability."
          : "Add a service to the public catalog."
      }
      className="w-[min(34rem,94vw)] overflow-y-auto"
    >
      {open ? (
        <ServiceForm
          key={service?.id ?? "new"}
          service={service}
          onClose={() => onOpenChange(false)}
        />
      ) : null}
    </Sheet>
  );
}

function ServiceForm({
  service,
  onClose,
}: {
  service: Service | null;
  onClose: () => void;
}) {
  const actions = useServiceActions();
  const [formError, setFormError] = useState<string | null>(null);
  const pending = actions.create.isPending || actions.update.isPending;

  const form = useForm({
    defaultValues: serviceFormDefaults(service),
    validators: {
      onSubmit: ({ value }) => {
        const parsed = serviceFormSchema.safeParse(value);
        return parsed.success ? undefined : parsed.error.issues;
      },
    },
    onSubmit: ({ value }) => {
      setFormError(null);
      const parsed = serviceFormSchema.safeParse(value);
      if (!parsed.success) return;

      if (service) {
        const payload = buildUpdateServicePayload(parsed.data, service);
        if (!payload) {
          setFormError("At least one field is required");
          return;
        }
        const validated = updateServiceSchema.safeParse(payload);
        if (!validated.success) {
          setFormError(
            validated.error.issues[0]?.message ?? "Check the form fields.",
          );
          return;
        }

        actions.update.mutate(
          { id: service.id, payload },
          {
            onSuccess: () => {
              toast.add({
                type: "success",
                title: "Service updated",
                description: "The catalog changes are live.",
              });
              onClose();
            },
            onError: (error) => {
              const message = getApiErrorMessage(error);
              setFormError(message);
              toast.add({
                type: "error",
                title: "Can't update the service",
                description: message,
              });
            },
          },
        );
        return;
      }

      const payload = buildCreateServicePayload(parsed.data);
      actions.create.mutate(payload, {
        onSuccess: () => {
          toast.add({
            type: "success",
            title: "Service created",
            description: `${payload.name} is now in the catalog.`,
          });
          onClose();
        },
        onError: (error) => {
          const message = getApiErrorMessage(error);
          setFormError(message);
          toast.add({
            type: "error",
            title: "Can't create the service",
            description: message,
          });
        },
      });
    },
  });

  return (
    <>
      <div className="border-b border-border px-5 py-5 pr-14">
        <p className="text-xs text-muted-foreground">
          {service ? "Catalog service" : "New catalog service"}
        </p>
        <h2 className="mt-1 text-lg font-semibold text-foreground">
          {service ? service.name : "Add service"}
        </h2>
        <p className="mt-1 text-sm leading-5 text-muted-foreground">
          {service
            ? "Update pricing, duration, or availability. Changes appear on the public catalog right away."
            : "Add a service customers can request from the public catalog."}
        </p>
      </div>

      <form
        noValidate
        aria-busy={pending}
        onSubmit={(event) => {
          event.preventDefault();
          void form.handleSubmit();
        }}
        className="space-y-5 px-5 py-5"
      >
        {formError ? <FormAlert variant="error">{formError}</FormAlert> : null}

        <form.Field name="name">
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;
            return (
              <FormField id="service-name" label="Name" error={error}>
                {(aria) => (
                  <Input
                    id="service-name"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    placeholder="e.g. AC installation"
                    maxLength={150}
                    disabled={pending}
                    {...aria}
                  />
                )}
              </FormField>
            );
          }}
        </form.Field>

        <form.Field name="description">
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;
            return (
              <FormField
                id="service-description"
                label="Description (optional)"
                hint="Shown on the public service page."
                error={error}
              >
                {(aria) => (
                  <Textarea
                    id="service-description"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    placeholder="What the service covers and what customers can expect"
                    maxLength={2000}
                    disabled={pending}
                    {...aria}
                  />
                )}
              </FormField>
            );
          }}
        </form.Field>

        <form.Field name="requiredSkill">
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;
            return (
              <FormField
                id="service-skill"
                label="Required skill"
                hint="The skill a technician needs to take this work."
                error={error}
              >
                {(aria) => (
                  <Input
                    id="service-skill"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    placeholder="e.g. AC Repair"
                    maxLength={100}
                    disabled={pending}
                    {...aria}
                  />
                )}
              </FormField>
            );
          }}
        </form.Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <form.Field name="basePriceAmount">
            {(field) => {
              const error = field.state.meta.isTouched
                ? fieldErrorMessage(field.state.meta.errors)
                : undefined;
              return (
                <FormField
                  id="service-price"
                  label="Base price"
                  hint="In BDT, up to 2 decimal places."
                  error={error}
                >
                  {(aria) => (
                    <Input
                      id="service-price"
                      type="text"
                      inputMode="decimal"
                      value={field.state.value}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      onBlur={field.handleBlur}
                      placeholder="0.00"
                      autoComplete="off"
                      className="font-mono"
                      disabled={pending}
                      {...aria}
                    />
                  )}
                </FormField>
              );
            }}
          </form.Field>

          <form.Field name="estimatedDurationMinutes">
            {(field) => {
              const error = field.state.meta.isTouched
                ? fieldErrorMessage(field.state.meta.errors)
                : undefined;
              return (
                <FormField
                  id="service-duration"
                  label="Estimated duration"
                  hint="Whole minutes."
                  error={error}
                >
                  {(aria) => (
                    <Input
                      id="service-duration"
                      type="number"
                      min="1"
                      step="1"
                      inputMode="numeric"
                      value={field.state.value}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      onBlur={field.handleBlur}
                      placeholder="60"
                      className="font-mono"
                      disabled={pending}
                      {...aria}
                    />
                  )}
                </FormField>
              );
            }}
          </form.Field>
        </div>

        <form.Field name="isActive">
          {(field) => (
            <div className="flex items-start justify-between gap-4 rounded-md border border-border bg-surface-muted px-3 py-3">
              <div className="min-w-0">
                <Label htmlFor="service-active">Active</Label>
                <p
                  id="service-active-hint"
                  className="mt-1 text-sm leading-5 text-muted-foreground"
                >
                  Inactive services stay in the catalog but are hidden from
                  customers.
                </p>
              </div>
              <Switch
                id="service-active"
                checked={field.state.value}
                onCheckedChange={(checked) => field.handleChange(checked)}
                disabled={pending}
                aria-describedby="service-active-hint"
                className="mt-0.5"
              />
            </div>
          )}
        </form.Field>

        <div className="flex flex-col-reverse gap-2 border-t border-border pt-5 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={pending}
          >
            Cancel
          </Button>

          {service ? (
            <form.Subscribe
              selector={(state) => hasServiceChanges(state.values, service)}
            >
              {(hasChanges) => (
                <Button type="submit" disabled={!hasChanges || pending}>
                  {actions.update.isPending ? (
                    <>
                      <Loader2 aria-hidden="true" className="animate-spin" />
                      Saving changes
                    </>
                  ) : (
                    "Save changes"
                  )}
                </Button>
              )}
            </form.Subscribe>
          ) : (
            <Button type="submit" disabled={pending}>
              {actions.create.isPending ? (
                <>
                  <Loader2 aria-hidden="true" className="animate-spin" />
                  Creating service
                </>
              ) : (
                "Create service"
              )}
            </Button>
          )}
        </div>
      </form>
    </>
  );
}
