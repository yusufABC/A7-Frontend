"use client";

import { Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatMoney, parseAmount } from "@/lib/format";
import type {
  EstimateItemFormValue,
  EstimateRowErrors,
} from "@/validation/estimate.validation";

export function EstimateItemEditor({
  index,
  item,
  errors,
  onChange,
  onRemove,
  canRemove,
}: {
  index: number;
  item: EstimateItemFormValue;
  errors?: EstimateRowErrors;
  onChange: (item: EstimateItemFormValue) => void;
  onRemove: () => void;
  canRemove: boolean;
}) {
  const amount = parseAmount(item.unitPrice);
  const errorId = (field: string) => `estimate-item-${field}-error-${index}`;

  return (
    <fieldset className="min-w-0 border-t border-border pt-4 first:border-t-0 first:pt-0">
      <legend className="sr-only">Estimate item {index + 1}</legend>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.5fr)_minmax(140px,.8fr)_110px_minmax(140px,.8fr)_auto]">
        <div className="min-w-0">
          <label
            htmlFor={`estimate-item-name-${index}`}
            className="mb-1.5 block text-xs font-medium text-foreground"
          >
            Item name <span aria-hidden="true">*</span>
          </label>
          <Input
            id={`estimate-item-name-${index}`}
            value={item.name}
            onChange={(event) =>
              onChange({ ...item, name: event.target.value })
            }
            maxLength={160}
            autoComplete="off"
            aria-invalid={errors?.name ? true : undefined}
            aria-describedby={errors?.name ? errorId("name") : undefined}
          />
          {errors?.name ? (
            <p id={errorId("name")} className="mt-1 text-xs text-signal-danger">
              {errors.name}
            </p>
          ) : null}
        </div>
        <div>
          <label
            htmlFor={`estimate-item-type-${index}`}
            className="mb-1.5 block text-xs font-medium text-foreground"
          >
            Type
          </label>
          <select
            id={`estimate-item-type-${index}`}
            value={item.type}
            onChange={(event) =>
              onChange({
                ...item,
                type: event.target.value as EstimateItemFormValue["type"],
              })
            }
            className="h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <option value="LABOR">Labor</option>
            <option value="MATERIAL">Material</option>
          </select>
        </div>
        <div>
          <label
            htmlFor={`estimate-item-quantity-${index}`}
            className="mb-1.5 block text-xs font-medium text-foreground"
          >
            Quantity
          </label>
          <Input
            id={`estimate-item-quantity-${index}`}
            type="text"
            inputMode="decimal"
            placeholder="e.g. 1"
            value={item.quantity}
            onChange={(event) =>
              onChange({ ...item, quantity: event.target.value })
            }
            autoComplete="off"
            aria-invalid={errors?.quantity ? true : undefined}
            aria-describedby={
              errors?.quantity ? errorId("quantity") : undefined
            }
          />
          {errors?.quantity ? (
            <p
              id={errorId("quantity")}
              className="mt-1 text-xs text-signal-danger"
            >
              {errors.quantity}
            </p>
          ) : null}
        </div>
        <div>
          <label
            htmlFor={`estimate-item-price-${index}`}
            className="mb-1.5 block text-xs font-medium text-foreground"
          >
            Amount (BDT)
          </label>
          <Input
            id={`estimate-item-price-${index}`}
            type="text"
            inputMode="decimal"
            placeholder="e.g. 1400"
            value={item.unitPrice}
            onChange={(event) =>
              onChange({ ...item, unitPrice: event.target.value })
            }
            autoComplete="off"
            aria-invalid={errors?.unitPrice ? true : undefined}
            aria-describedby={
              errors?.unitPrice ? errorId("unitPrice") : undefined
            }
          />
          {errors?.unitPrice ? (
            <p
              id={errorId("unitPrice")}
              className="mt-1 text-xs text-signal-danger"
            >
              {errors.unitPrice}
            </p>
          ) : null}
        </div>
        <div className="flex items-start">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onRemove}
            disabled={!canRemove}
            aria-label={`Remove estimate item ${index + 1}`}
            className="size-10"
          >
            <Minus aria-hidden="true" className="size-4" />
          </Button>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex min-h-11 items-center gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            checked={item.customerProvided}
            onChange={(event) =>
              onChange({ ...item, customerProvided: event.target.checked })
            }
            className="size-4 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          />
          Customer provided
        </label>
        <p className="font-mono text-sm tabular-nums text-foreground">
          Row amount {amount === null ? "—" : formatMoney(amount)}
          {amount !== null && item.customerProvided ? (
            <span className="ml-2 font-sans text-xs font-medium text-muted-foreground">
              Not billed
            </span>
          ) : null}
        </p>
      </div>
    </fieldset>
  );
}
