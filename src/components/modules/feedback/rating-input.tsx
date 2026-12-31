"use client";

import { CircleAlert, Star } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/utils";

const STARS = [1, 2, 3, 4, 5] as const;

export const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very good",
  5: "Excellent",
};

/**
 * Star rating built on native radio inputs, so arrow keys move between stars,
 * Space selects, and screen readers announce a real radio group.
 */
export function RatingInput({
  value,
  onChange,
  onBlur,
  disabled = false,
  error,
  errorId,
}: {
  value: number;
  onChange: (value: number) => void;
  onBlur?: () => void;
  disabled?: boolean;
  error?: string;
  errorId?: string;
}) {
  const groupId = useId();
  const [hovered, setHovered] = useState<number | null>(null);
  const activeValue = hovered ?? (value >= 1 ? value : null);

  return (
    <fieldset
      aria-describedby={error && errorId ? errorId : undefined}
      aria-invalid={error ? true : undefined}
      disabled={disabled}
      className="min-w-0 border-0 p-0"
    >
      <legend className="p-0 text-sm font-medium text-foreground">
        Rating
      </legend>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
        <div className="flex items-center gap-1">
          {STARS.map((star) => {
            const inputId = `${groupId}-${star}`;
            const filled = activeValue !== null && star <= activeValue;

            return (
              <label
                key={star}
                htmlFor={inputId}
                onMouseEnter={() => setHovered(star)}
                onMouseLeave={() => setHovered(null)}
                className={cn(
                  "inline-flex size-11 items-center justify-center rounded-md hover:bg-accent",
                  "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring",
                  disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
                )}
              >
                <input
                  id={inputId}
                  type="radio"
                  name={groupId}
                  value={star}
                  checked={value === star}
                  disabled={disabled}
                  onChange={() => onChange(star)}
                  onBlur={onBlur}
                  onFocus={() => setHovered(star)}
                  className="sr-only"
                />
                <Star
                  aria-hidden="true"
                  className={cn(
                    "size-6 transition-colors",
                    filled
                      ? "fill-primary text-primary"
                      : "fill-transparent text-border-strong",
                  )}
                />
                <span className="sr-only">
                  {star} {star === 1 ? "star" : "stars"}, {RATING_LABELS[star]}
                </span>
              </label>
            );
          })}
        </div>
        <span aria-live="polite" className="text-sm text-muted-foreground">
          {activeValue !== null
            ? `${activeValue} of 5, ${RATING_LABELS[activeValue]}`
            : "Select 1 to 5 stars"}
        </span>
      </div>
      {error && errorId ? (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-signal-danger"
        >
          <CircleAlert
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0"
          />
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
