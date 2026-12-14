"use client";

import { useForm } from "@tanstack/react-form";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  FormAlert,
  FormField,
  fieldErrorMessage,
} from "@/components/form/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useMe } from "@/hooks/auth";
import { useServices } from "@/hooks/service/use-services";
import { useCreateServiceRequest } from "@/hooks/service-request";
import { getApiErrorMessage } from "@/lib/apiError";
import {
  ATTACHMENT_ACCEPT,
  ATTACHMENT_MIME_TYPES,
  createServiceRequestSchema,
  MAX_ATTACHMENT_BYTES,
  MAX_ATTACHMENTS,
  MAX_DESCRIPTION_LENGTH,
} from "@/validation/service-request.validation";

export function CreateRequestForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const presetServiceId = searchParams.get("serviceId") ?? "";
  const { data: user } = useMe();
  const servicesQuery = useServices();
  const createMutation = useCreateServiceRequest();
  const [attachments, setAttachments] = useState<File[]>([]);
  const [attachmentError, setAttachmentError] = useState<string | undefined>();

  const form = useForm({
    defaultValues: {
      serviceId: presetServiceId,
      description: "",
      preferredDateTime: "",
    },
    validators: { onSubmit: createServiceRequestSchema },
    onSubmit: ({ value }) => {
      if (!user?.addressLine || !user.city || !user.district) return;

      if (attachmentError) {
        document.getElementById("request-attachments")?.focus();
        return;
      }

      const preferredDateTime = value.preferredDateTime
        ? new Date(value.preferredDateTime).toISOString()
        : undefined;

      createMutation.mutate(
        {
          serviceId: value.serviceId,
          description: value.description,
          preferredDateTime,
          attachments,
        },
        {
          onSuccess: (request) => {
            toast.add({
              type: "success",
              title: "Service request sent",
              description: "It is ready for manager review.",
            });
            router.push(`/customer/requests/${request.id}`);
          },
          onError: (error) => {
            toast.add({
              type: "error",
              title: "Can't send this request",
              description: getApiErrorMessage(error),
            });
          },
        },
      );
    },
  });

  useEffect(() => {
    if (presetServiceId) form.setFieldValue("serviceId", presetServiceId);
  }, [presetServiceId, form]);

  const previewUrls = useMemo(
    () => attachments.map((file) => URL.createObjectURL(file)),
    [attachments],
  );

  useEffect(() => {
    return () => {
      for (const url of previewUrls) URL.revokeObjectURL(url);
    };
  }, [previewUrls]);

  const addressComplete = Boolean(
    user?.addressLine && user.city && user.district,
  );

  const addAttachments = (files: FileList | null) => {
    if (!files) return;

    const incoming = Array.from(files);
    const remaining = MAX_ATTACHMENTS - attachments.length;

    if (remaining <= 0) {
      setAttachmentError(`Attach no more than ${MAX_ATTACHMENTS} files`);
      return;
    }

    const accepted: File[] = [];
    for (const file of incoming.slice(0, remaining)) {
      if (!(ATTACHMENT_MIME_TYPES as readonly string[]).includes(file.type)) {
        setAttachmentError(`${file.name}: use JPEG, PNG, or PDF`);
        continue;
      }
      if (file.size > MAX_ATTACHMENT_BYTES) {
        setAttachmentError(`${file.name}: keep each file at 5 MB or less`);
        continue;
      }
      accepted.push(file);
    }

    if (accepted.length > 0) {
      setAttachments((current) => [...current, ...accepted]);
      setAttachmentError(undefined);
    }

    if (incoming.length > remaining) {
      setAttachmentError(`Attach no more than ${MAX_ATTACHMENTS} files`);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments((current) =>
      current.filter((_, itemIndex) => itemIndex !== index),
    );
    setAttachmentError(undefined);
  };

  if (!addressComplete || !user) {
    return (
      <div className="max-w-2xl rounded-lg border border-signal-warning bg-surface p-5">
        <FormAlert variant="error">
          <p className="font-medium text-foreground">
            Complete your service address
          </p>
          <p className="mt-1 text-signal-danger">
            The address snapshot needs your address line, city, and district.
          </p>
          <Link
            href="/settings/profile"
            className="mt-3 inline-flex h-11 items-center rounded-md bg-secondary px-4 text-sm font-medium text-secondary-foreground"
          >
            Complete profile
          </Link>
        </FormAlert>
      </div>
    );
  }

  return (
    <form
      noValidate
      aria-busy={createMutation.isPending}
      onSubmit={(event) => {
        event.preventDefault();
        form.handleSubmit();
      }}
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start"
    >
      <div className="flex flex-col gap-5 rounded-lg border border-border bg-surface p-4 sm:p-5">
        <form.Field
          name="serviceId"
          validators={{ onBlur: createServiceRequestSchema.shape.serviceId }}
        >
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;

            return (
              <FormField id="request-service" label="Service" error={error}>
                {(aria) => (
                  <Select
                    items={servicesQuery.data?.map((service) => ({
                      value: service.id,
                      label: service.name,
                    }))}
                    value={field.state.value || null}
                    onValueChange={(value) =>
                      field.handleChange((value as string | null) ?? "")
                    }
                    disabled={servicesQuery.isPending}
                  >
                    <SelectTrigger
                      id="request-service"
                      className="w-full"
                      aria-describedby={aria["aria-describedby"]}
                      aria-invalid={aria["aria-invalid"]}
                      onBlur={field.handleBlur}
                    >
                      <SelectValue placeholder="Choose a service" />
                    </SelectTrigger>
                    <SelectContent>
                      {servicesQuery.data?.map((service) => (
                        <SelectItem key={service.id} value={service.id}>
                          {service.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </FormField>
            );
          }}
        </form.Field>

        <form.Field
          name="description"
          validators={{
            onBlur: createServiceRequestSchema.shape.description,
          }}
        >
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;

            return (
              <FormField
                id="request-description"
                label="What needs fixing?"
                hint="Describe the fault, location, and access details."
                error={error}
              >
                {(aria) => (
                  <>
                    <Textarea
                      id="request-description"
                      name="description"
                      value={field.state.value}
                      maxLength={MAX_DESCRIPTION_LENGTH}
                      placeholder="The kitchen tap has a constant leak under the sink..."
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      onBlur={field.handleBlur}
                      {...aria}
                    />
                    <p className="self-end font-mono text-xs tabular-nums text-muted-foreground">
                      {field.state.value.length}/{MAX_DESCRIPTION_LENGTH}
                    </p>
                  </>
                )}
              </FormField>
            );
          }}
        </form.Field>

        <form.Field name="preferredDateTime">
          {(field) => (
            <FormField
              id="request-preferred-time"
              label="Preferred date and time (optional)"
              hint="This is a preference, not a confirmed appointment."
            >
              {(aria) => (
                <Input
                  id="request-preferred-time"
                  name="preferredDateTime"
                  type="datetime-local"
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  onBlur={field.handleBlur}
                  {...aria}
                />
              )}
            </FormField>
          )}
        </form.Field>

        <div className="flex flex-col gap-2">
          <label htmlFor="request-attachments" className="text-sm font-medium">
            Photos or PDF (optional)
          </label>
          <p className="text-sm text-muted-foreground">
            Up to 3 files, 5 MB each. JPEG, PNG, or PDF.
          </p>

          <Input
            id="request-attachments"
            type="file"
            accept={ATTACHMENT_ACCEPT}
            multiple
            onChange={(event) => {
              addAttachments(event.target.files);
              event.target.value = "";
            }}
            aria-describedby={
              attachmentError ? "request-attachments-error" : undefined
            }
            aria-invalid={attachmentError ? true : undefined}
            className="max-sm:h-11"
          />

          {attachmentError ? (
            <p
              id="request-attachments-error"
              role="alert"
              className="text-sm font-medium text-signal-danger"
            >
              {attachmentError}
            </p>
          ) : null}

          {attachments.length > 0 ? (
            <ul className="grid gap-3 sm:grid-cols-2">
              {attachments.map((file, index) => (
                <li
                  key={`${file.name}-${file.size}-${file.lastModified}`}
                  className="flex min-w-0 items-center gap-3 rounded-md border border-border bg-surface-muted p-2"
                >
                  {file.type.startsWith("image/") ? (
                    // Previews are local object URLs and need no remote image optimization.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={previewUrls[index]}
                      alt="Attachment preview"
                      className="size-14 shrink-0 rounded-sm object-cover"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex size-14 shrink-0 items-center justify-center rounded-sm border border-border bg-surface"
                    >
                      <ImagePlus className="size-5 text-muted-foreground" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {file.name}
                    </p>
                    <p className="mt-0.5 font-mono text-xs tabular-nums text-muted-foreground">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove ${file.name}`}
                    onClick={() => removeAttachment(index)}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      <aside className="lg:sticky lg:top-20">
        <div className="rounded-lg border border-border bg-surface p-5">
          <h2 className="text-md font-semibold text-foreground">
            Service address
          </h2>
          <address className="mt-3 not-italic text-sm text-muted-foreground">
            {user.addressLine}
            <br />
            {user.city}, {user.district}
            {user.postalCode ? ` ${user.postalCode}` : ""}
          </address>
          <Link
            href="/settings/profile"
            className="mt-3 inline-flex text-sm font-medium text-foreground underline underline-offset-4"
          >
            Edit profile address
          </Link>

          <Button
            type="submit"
            size="lg"
            className="mt-5 w-full"
            disabled={createMutation.isPending || servicesQuery.isPending}
          >
            {createMutation.isPending ? (
              <>
                <Loader2 aria-hidden="true" className="animate-spin" />
                Sending request
              </>
            ) : (
              "Send service request"
            )}
          </Button>
        </div>
      </aside>
    </form>
  );
}
