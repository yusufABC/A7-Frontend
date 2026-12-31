"use client";

import type { TechnicianWorkingDays } from "@/types";

const DAYS = [
  ["sun", "Sunday"],
  ["mon", "Monday"],
  ["tue", "Tuesday"],
  ["wed", "Wednesday"],
  ["thu", "Thursday"],
  ["fri", "Friday"],
  ["sat", "Saturday"],
] as const;

export function WorkingDaysPicker({
  value,
  onChange,
}: {
  value: TechnicianWorkingDays;
  onChange: (value: TechnicianWorkingDays) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-foreground">
        Working days
      </legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {DAYS.map(([key, label]) => (
          <label
            key={key}
            htmlFor={`working-day-${key}`}
            className="flex min-h-11 items-center gap-2 rounded-md border border-border bg-surface px-3 text-sm text-foreground"
          >
            <input
              id={`working-day-${key}`}
              type="checkbox"
              checked={value[key] === true}
              onChange={(event) =>
                onChange({ ...value, [key]: event.target.checked })
              }
              className="size-4 accent-primary"
            />
            <span>{label.slice(0, 3)}</span>
            <span className="sr-only">{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
