"use client";

import { useForm } from "@tanstack/react-form";
import { FilePlus2, Loader2, Plus, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { FormField, fieldErrorMessage } from "@/components/form/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useWorkOrderActions } from "@/hooks/work-order";
import { getApiErrorMessage } from "@/lib/apiError";
import {
  MAX_REPORT_ATTACHMENT_BYTES,
  MAX_REPORT_ATTACHMENTS,
  REPORT_ATTACHMENT_ACCEPT,
  REPORT_ATTACHMENT_MIME_TYPES,
  serviceReportSchema,
} from "@/validation/work-order.validation";

export function ServiceReportForm({ id }: { id: string }) {
  const { report } = useWorkOrderActions(id);
  const fileInput = useRef<HTMLInputElement>(null);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [attachmentError, setAttachmentError] = useState<string>();

  const form = useForm({
    defaultValues: {
      diagnosis: "",
      workPerformed: "",
      laborHours: 1,
      notes: "",
      items: [] as {
        name: string;
        quantity: number;
        customerProvided: boolean;
      }[],
    },
    validators: { onSubmit: serviceReportSchema },
    onSubmit: ({ value }) => {
      if (attachmentError) {
        fileInput.current?.focus();
        return;
      }

      report.mutate(
        {
          ...value,
          notes: value.notes || undefined,
          attachments,
        },
        {
          onSuccess: () => {
            toast.add({
              type: "success",
              title: "Service report submitted",
              description:
                "The work order is complete and the invoice is now available.",
            });
            form.reset();
            setAttachments([]);
            setAttachmentError(undefined);
          },
          onError: (error) =>
            toast.add({
              type: "error",
              title: "Can't submit the service report",
              description: getApiErrorMessage(error),
            }),
        },
      );
    },
  });

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const incoming = Array.from(files);
    const remaining = MAX_REPORT_ATTACHMENTS - attachments.length;
    if (remaining <= 0) {
      setAttachmentError(`Add no more than ${MAX_REPORT_ATTACHMENTS} files.`);
      return;
    }

    const accepted: File[] = [];
    const errors: string[] = [];
    for (const file of incoming.slice(0, remaining)) {
      if (
        !(REPORT_ATTACHMENT_MIME_TYPES as readonly string[]).includes(file.type)
      ) {
        errors.push(`${file.name}: use a JPEG, PNG, or PDF file.`);
        continue;
      }
      if (file.size > MAX_REPORT_ATTACHMENT_BYTES) {
        errors.push(`${file.name}: keep each file at 5 MB or less.`);
        continue;
      }
      accepted.push(file);
    }
    if (accepted.length) {
      setAttachments((current) => [...current, ...accepted]);
    }
    if (incoming.length > remaining) {
      errors.push(`Add no more than ${MAX_REPORT_ATTACHMENTS} files.`);
    }
    setAttachmentError(errors[0]);
    if (fileInput.current) fileInput.current.value = "";
  };

  return (
    <form
      noValidate
      aria-busy={report.isPending}
      onSubmit={(event) => {
        event.preventDefault();
        form.handleSubmit();
      }}
      className="space-y-5"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <form.Field name="diagnosis">
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;
            return (
              <FormField id="report-diagnosis" label="Diagnosis" error={error}>
                {(aria) => (
                  <Textarea
                    id="report-diagnosis"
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
        <form.Field name="workPerformed">
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;
            return (
              <FormField
                id="report-work-performed"
                label="Work performed"
                error={error}
              >
                {(aria) => (
                  <Textarea
                    id="report-work-performed"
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
        <form.Field name="laborHours">
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;
            return (
              <FormField
                id="report-labor-hours"
                label="Labor hours"
                error={error}
              >
                {(aria) => (
                  <Input
                    id="report-labor-hours"
                    type="number"
                    min="0.01"
                    step="0.01"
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
        <form.Field name="notes">
          {(field) => (
            <FormField id="report-notes" label="Notes (optional)">
              {() => (
                <Textarea
                  id="report-notes"
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  onBlur={field.handleBlur}
                />
              )}
            </FormField>
          )}
        </form.Field>
      </div>

      <section
        aria-labelledby="report-items-heading"
        className="border-t border-border pt-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3
              id="report-items-heading"
              className="text-sm font-semibold text-foreground"
            >
              Materials used
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Record items used, including items provided by the customer.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              form.setFieldValue("items", [
                ...form.getFieldValue("items"),
                { name: "", quantity: 1, customerProvided: false },
              ])
            }
          >
            <Plus aria-hidden="true" />
            Add item
          </Button>
        </div>
        <form.Field name="items">
          {(field) => (
            <div className="mt-3 space-y-3">
              {field.state.value.length === 0 ? (
                <p className="rounded-md bg-surface-muted px-3 py-2.5 text-sm text-muted-foreground">
                  No materials recorded.
                </p>
              ) : null}
              {field.state.value.map((item, index) => (
                <div
                  key={`${index}-${item.name}`}
                  className="grid gap-3 rounded-md border border-border p-3 sm:grid-cols-[minmax(0,1fr)_120px_auto_auto] sm:items-end"
                >
                  <FormField id={`report-item-name-${index}`} label="Item name">
                    {() => (
                      <Input
                        id={`report-item-name-${index}`}
                        value={item.name}
                        onChange={(event) => {
                          const items = [...field.state.value];
                          items[index] = {
                            ...items[index],
                            name: event.target.value,
                          };
                          field.handleChange(items);
                        }}
                      />
                    )}
                  </FormField>
                  <FormField
                    id={`report-item-quantity-${index}`}
                    label="Quantity"
                  >
                    {() => (
                      <Input
                        id={`report-item-quantity-${index}`}
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={item.quantity}
                        onChange={(event) => {
                          const items = [...field.state.value];
                          items[index] = {
                            ...items[index],
                            quantity: Number(event.target.value),
                          };
                          field.handleChange(items);
                        }}
                      />
                    )}
                  </FormField>
                  <label
                    htmlFor={`report-item-provided-${index}`}
                    className="flex min-h-11 items-center gap-2 text-sm text-foreground"
                  >
                    <input
                      id={`report-item-provided-${index}`}
                      type="checkbox"
                      checked={item.customerProvided}
                      onChange={(event) => {
                        const items = [...field.state.value];
                        items[index] = {
                          ...items[index],
                          customerProvided: event.target.checked,
                        };
                        field.handleChange(items);
                      }}
                      className="size-4 accent-primary"
                    />
                    Customer provided
                  </label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${item.name || `item ${index + 1}`}`}
                    onClick={() =>
                      field.handleChange(
                        field.state.value.filter(
                          (_, itemIndex) => itemIndex !== index,
                        ),
                      )
                    }
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </form.Field>
      </section>

      <section
        aria-labelledby="report-attachments-heading"
        className="border-t border-border pt-4"
      >
        <h3
          id="report-attachments-heading"
          className="text-sm font-semibold text-foreground"
        >
          Work photos and documents
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Optional · up to 5 JPEG, PNG, or PDF files · 5 MB each.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Input
            ref={fileInput}
            id="report-attachments"
            type="file"
            accept={REPORT_ATTACHMENT_ACCEPT}
            multiple
            onChange={(event) => addFiles(event.target.files)}
            className="h-auto min-h-11 max-w-xl py-2"
            aria-invalid={attachmentError ? true : undefined}
            aria-describedby={
              attachmentError ? "report-attachments-error" : undefined
            }
          />
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <FilePlus2 aria-hidden="true" className="size-4" />
            {attachments.length}/{MAX_REPORT_ATTACHMENTS} selected
          </span>
        </div>
        {attachmentError ? (
          <p
            id="report-attachments-error"
            role="alert"
            className="mt-2 text-sm font-medium text-signal-danger"
          >
            {attachmentError}
          </p>
        ) : null}
        {attachments.length ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {attachments.map((file, index) => (
              <li
                key={`${file.name}-${file.lastModified}`}
                className="flex min-h-10 items-center gap-2 rounded-md border border-border bg-surface px-3 text-sm text-foreground"
              >
                <span className="max-w-56 truncate">{file.name}</span>
                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  onClick={() => {
                    setAttachments((current) =>
                      current.filter((_, itemIndex) => itemIndex !== index),
                    );
                    setAttachmentError(undefined);
                  }}
                  className="inline-flex size-8 items-center justify-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <Trash2 aria-hidden="true" className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Submitting this report completes the work order and creates its
          invoice.
        </p>
        <Button
          type="submit"
          disabled={report.isPending}
          className="w-full sm:w-auto"
        >
          {report.isPending ? (
            <>
              <Loader2 aria-hidden="true" className="animate-spin" />
              Submitting report
            </>
          ) : (
            "Submit report"
          )}
        </Button>
      </div>
    </form>
  );
}
