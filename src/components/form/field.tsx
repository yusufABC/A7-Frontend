import { cn } from "cn";
import { CircleAlert, Info } from "lucide-react";
import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";

/** ARIA wiring handed to the control by `FormField`. */
export interface FieldAria {
  "aria-invalid": true | undefined;
  "aria-describedby": string | undefined;
}

interface FormFieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: (aria: FieldAria) => ReactNode;
}

/**
 * Label, control, hint, and error in one place, so every input is connected
 * with `aria-describedby` and the error is announced.
 */
export function FormField({
  id,
  label,
  hint,
  error,
  className,
  children,
}: FormFieldProps) {
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children({
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy || undefined,
      })}
      {hint && !error ? (
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="flex items-start gap-1.5 text-sm font-medium text-signal-danger"
        >
          <CircleAlert
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0"
          />
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** TanStack Form hands back strings or Standard Schema issues; read either. */
export function fieldErrorMessage(
  errors: readonly unknown[],
): string | undefined {
  for (const error of errors) {
    if (!error) continue;
    if (typeof error === "string") return error;

    if (typeof error === "object" && error !== null) {
      const message = (error as { message?: unknown }).message;
      if (typeof message === "string" && message.length > 0) return message;
    }
  }

  return undefined;
}

export function FormAlert({
  variant = "info",
  children,
}: {
  variant?: "info" | "error";
  children: ReactNode;
}) {
  const Icon = variant === "error" ? CircleAlert : Info;

  return (
    <div
      className={cn(
        "flex items-start gap-2 rounded-md border px-3 py-2.5 text-sm",
        variant === "error"
          ? "border-signal-danger/30 bg-signal-danger-surface text-signal-danger"
          : "border-border bg-surface-muted text-foreground",
      )}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
