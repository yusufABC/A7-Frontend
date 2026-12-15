"use client";

import { useForm, useStore } from "@tanstack/react-form";
import { Plus, Send } from "lucide-react";
import { useState } from "react";
import { EstimateItemEditor } from "@/components/modules/estimates/estimate-item-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { useEstimateActions } from "@/hooks/estimate.hook";
import { getApiErrorMessage } from "@/lib/apiError";
import { formatMoney, parseAmount, toNumber } from "@/lib/format";
import type { EstimateItem } from "@/types/estimate.type";
import {
  createEstimateFormSchema,
  type EstimateItemField,
  type EstimateItemFormValue,
  type EstimateRowErrors,
} from "@/validation/estimate.validation";

const emptyItem: EstimateItemFormValue = {
  rowId: "estimate-item-first",
  name: "",
  quantity: "",
  unitPrice: "",
  type: "LABOR",
  customerProvided: false,
};

function createEmptyItem(): EstimateItemFormValue {
  return { ...emptyItem, rowId: crypto.randomUUID() };
}

const inputIdByField: Record<EstimateItemField, string> = {
  name: "name",
  quantity: "quantity",
  unitPrice: "price",
};

function roundAmount(value: number): number {
  return Math.round(value * 100) / 100;
}

export type EstimateFormMode = "create" | "revision" | "additional";

const formCopy: Record<
  EstimateFormMode,
  { title: string; description: string; action: string }
> = {
  create: {
    title: "Send estimate",
    description: "Add labor and material items for the customer to review.",
    action: "Send estimate",
  },
  revision: {
    title: "Update estimate",
    description:
      "The items the customer asked about are pre-filled. Change or add rows, then send the next version for review.",
    action: "Send next version",
  },
  additional: {
    title: "Add to estimate",
    description:
      "The approved items are pre-filled. Add the extra work, then send the next version. The customer must approve it before you continue.",
    action: "Send next version",
  },
};

function toFormItem(item: EstimateItem): EstimateItemFormValue {
  return {
    rowId: crypto.randomUUID(),
    name: item.name,
    quantity: String(toNumber(item.quantity)),
    unitPrice: String(toNumber(item.unitPrice)),
    type: item.type,
    customerProvided: item.customerProvided,
  };
}

export function CreateEstimateForm({
  workOrderId,
  nextVersion,
  mode,
  initialItems,
  initialValidUntil,
}: {
  workOrderId: string;
  nextVersion: number;
  mode: EstimateFormMode;
  initialItems: EstimateItem[];
  initialValidUntil: string | null;
}) {
  const actions = useEstimateActions(workOrderId);
  const [formError, setFormError] = useState<string>();
  const [rowErrors, setRowErrors] = useState<Record<number, EstimateRowErrors>>(
    {},
  );
  const copy = formCopy[mode];

  // Snapshot once: the pre-filled rows must not be rebuilt while typing.
  const [initialValues] = useState(() => ({
    validUntil: initialValidUntil ? initialValidUntil.slice(0, 10) : "",
    items:
      initialItems.length > 0
        ? initialItems.map(toFormItem)
        : [{ ...emptyItem }],
  }));

  const form = useForm({
    defaultValues: initialValues,
    onSubmit: ({ value }) => {
      const parsed = createEstimateFormSchema.safeParse(value);
      if (!parsed.success) {
        const nextRowErrors: Record<number, EstimateRowErrors> = {};
        for (const issue of parsed.error.issues) {
          const [root, rawIndex, rawField] = issue.path;
          if (root !== "items" || typeof rawIndex !== "number") continue;
          if (
            rawField !== "name" &&
            rawField !== "quantity" &&
            rawField !== "unitPrice"
          ) {
            continue;
          }
          const field: EstimateItemField = rawField;
          nextRowErrors[rawIndex] ??= {};
          nextRowErrors[rawIndex][field] ??= issue.message;
        }

        setRowErrors(nextRowErrors);
        const firstMessage =
          parsed.error.issues[0]?.message ??
          "Check the estimate details and try again.";
        setFormError(firstMessage);

        const firstRow = Object.keys(nextRowErrors)[0];
        if (firstRow !== undefined) {
          const rowIndex = Number(firstRow);
          const firstField = Object.keys(
            nextRowErrors[rowIndex],
          )[0] as EstimateItemField;
          document
            .getElementById(
              `estimate-item-${inputIdByField[firstField]}-${rowIndex}`,
            )
            ?.focus();
        }
        return;
      }

      setRowErrors({});
      setFormError(undefined);
      const validUntil = parsed.data.validUntil
        ? new Date(`${parsed.data.validUntil}T23:59:59`).toISOString()
        : undefined;

      actions.create.mutate(
        {
          items: parsed.data.items.map((item) => ({
            name: item.name,
            quantity: Number(item.quantity),
            unitPrice: Number(item.unitPrice),
            type: item.type,
            customerProvided: item.customerProvided,
          })),
          ...(validUntil ? { validUntil } : {}),
        },
        {
          onSuccess: (estimate) => {
            toast.add({
              type: "success",
              title: `Estimate v${estimate.versionNumber} sent`,
              description: "The customer can now review this estimate.",
            });
            form.reset();
            setRowErrors({});
          },
          onError: (error) => {
            setFormError(getApiErrorMessage(error));
            toast.add({
              type: "error",
              title: "Can't send estimate",
              description: getApiErrorMessage(error),
            });
          },
        },
      );
    },
  });

  // `form.state` is a snapshot; subscription keeps totals live while typing.
  const items = useStore(form.store, (state) => state.values.items);
  const isSubmitting = useStore(form.store, (state) => state.isSubmitting);

  let billedTotal = 0;
  let notBilledTotal = 0;
  for (const item of items) {
    const amount = parseAmount(item.unitPrice);
    if (amount === null) continue;
    if (item.customerProvided) notBilledTotal += amount;
    else billedTotal += amount;
  }
  billedTotal = roundAmount(billedTotal);
  notBilledTotal = roundAmount(notBilledTotal);

  const busy = actions.create.isPending || isSubmitting;

  return (
    <section className="rounded-lg border border-border bg-surface p-4 sm:p-5">
      <header className="mb-4 border-b border-border pb-4">
        <p className="font-mono text-xs tabular-nums text-muted-foreground">
          Next version · v{nextVersion}
        </p>
        <h3 className="mt-1 text-md font-semibold text-foreground">
          {copy.title}
        </h3>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          {copy.description}
        </p>
      </header>

      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          void form.handleSubmit();
        }}
        noValidate
      >
        <form.Field name="validUntil">
          {(field) => (
            <div className="max-w-xs">
              <label
                htmlFor="estimate-valid-until"
                className="mb-1.5 block text-sm font-medium text-foreground"
              >
                Valid until{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </label>
              <Input
                id="estimate-valid-until"
                type="date"
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
                min={new Date().toISOString().slice(0, 10)}
              />
            </div>
          )}
        </form.Field>

        <form.Field name="items" mode="array">
          {(field) => (
            <div className="space-y-4 rounded-md border border-border p-3 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-foreground">
                  Estimate items
                </h4>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    field.handleChange([
                      ...field.state.value,
                      createEmptyItem(),
                    ])
                  }
                  disabled={busy}
                >
                  <Plus aria-hidden="true" className="size-4" />
                  Add item
                </Button>
              </div>
              {field.state.value.map((item, index) => (
                <EstimateItemEditor
                  key={item.rowId}
                  index={index}
                  item={item}
                  errors={rowErrors[index]}
                  onChange={(updated) => {
                    setRowErrors({});
                    field.handleChange(
                      field.state.value.map((current, currentIndex) =>
                        currentIndex === index ? updated : current,
                      ),
                    );
                  }}
                  onRemove={() => {
                    setRowErrors({});
                    field.handleChange(
                      field.state.value.filter(
                        (_, currentIndex) => currentIndex !== index,
                      ),
                    );
                  }}
                  canRemove={field.state.value.length > 1}
                />
              ))}
            </div>
          )}
        </form.Field>

        <div className="rounded-md border border-border bg-surface-muted/60 p-3">
          <dl className="flex flex-col gap-1.5 text-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <dt className="text-muted-foreground">Billed items</dt>
              <dd className="font-mono tabular-nums text-foreground">
                {formatMoney(billedTotal)}
              </dd>
            </div>
            {notBilledTotal > 0 ? (
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <dt className="text-muted-foreground">
                  Customer provided, not billed
                </dt>
                <dd className="font-mono tabular-nums text-muted-foreground">
                  {formatMoney(notBilledTotal)}
                </dd>
              </div>
            ) : null}
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-border pt-2">
              <dt className="font-medium text-foreground">Estimate total</dt>
              <dd className="font-mono text-base font-semibold tabular-nums text-foreground">
                {formatMoney(billedTotal)}
              </dd>
            </div>
          </dl>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            Each row is billed at the amount you enter. Quantity is a record of
            how many units were used and is not multiplied into the total. The
            server recalculates the total from the same items.
          </p>
        </div>

        {formError ? (
          <p
            role="alert"
            className="rounded-md border border-signal-danger/30 bg-signal-danger-surface px-3 py-2 text-sm text-signal-danger"
          >
            {formError}
          </p>
        ) : null}
        <Button
          type="submit"
          disabled={busy}
          className="min-h-11 w-full sm:w-auto"
        >
          <Send aria-hidden="true" className="size-4" />
          {busy ? "Sending estimate…" : copy.action}
        </Button>
      </form>
    </section>
  );
}
