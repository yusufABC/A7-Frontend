"use client";

import { useForm } from "@tanstack/react-form";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import AuthHeader from "@/components/auth/auth-header";
import {
  FormAlert,
  FormField,
  fieldErrorMessage,
} from "@/components/form/field";
import { PasswordInput } from "@/components/form/password-input";
import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { toast } from "@/components/ui/toast";
import { useResetPassword } from "@/hooks/auth";
import { getApiErrorMessage } from "@/lib/apiError";
import {
  otpField,
  passwordField,
  resetPasswordSchema,
} from "@/validation/auth.validation";

const CODE_SLOTS = [0, 1, 2, 3, 4, 5];

export default function ResetPasswordForm({ email }: { email?: string }) {
  const resetMutation = useResetPassword();

  const form = useForm({
    defaultValues: { otp: "", newPassword: "", confirmPassword: "" },
    validators: { onSubmit: resetPasswordSchema },
    onSubmit: ({ value }) => {
      if (!email) return;

      resetMutation.mutate(
        { email, otp: value.otp, newPassword: value.newPassword },
        {
          onSuccess: () => {
            toast.add({
              type: "success",
              title: "Password reset",
              description: "Sign in with your new password.",
            });
          },
          onError: (error) => {
            toast.add({
              type: "error",
              title: "Can't reset the password",
              description: getApiErrorMessage(error),
            });
          },
        },
      );
    },
  });

  if (!email) {
    return (
      <div className="flex flex-col gap-6">
        <AuthHeader
          title="Choose a new password"
          description="This step needs the email address the reset code was sent to."
        />
        <FormAlert variant="error">
          <p>
            The address is missing from this link.{" "}
            <Link
              href="/forgot-password"
              className="font-medium underline underline-offset-4"
            >
              Request a new code
            </Link>{" "}
            to start again.
          </p>
        </FormAlert>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <AuthHeader
        title="Choose a new password"
        description={
          <>
            Enter the 6-digit code sent to{" "}
            <span className="font-medium text-foreground">{email}</span>, then
            set your new password.
          </>
        }
      />

      <form
        noValidate
        aria-busy={resetMutation.isPending}
        onSubmit={(event) => {
          event.preventDefault();
          form.handleSubmit();
        }}
        className="flex flex-col gap-5"
      >
        <form.Field name="otp" validators={{ onBlur: otpField }}>
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;

            return (
              <FormField id="reset-otp" label="Verification code" error={error}>
                {(aria) => (
                  <InputOTP
                    id="reset-otp"
                    name="otp"
                    maxLength={6}
                    pattern={REGEXP_ONLY_DIGITS}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    autoFocus
                    value={field.state.value}
                    onChange={(value) => field.handleChange(value)}
                    onBlur={field.handleBlur}
                    aria-invalid={aria["aria-invalid"]}
                    aria-describedby={aria["aria-describedby"]}
                  >
                    <InputOTPGroup aria-hidden="true">
                      {CODE_SLOTS.map((index) => (
                        <InputOTPSlot key={index} index={index} />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                )}
              </FormField>
            );
          }}
        </form.Field>

        <form.Field name="newPassword" validators={{ onBlur: passwordField }}>
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;

            return (
              <FormField
                id="reset-password"
                label="New password"
                hint="At least 8 characters, with one letter and one number."
                error={error}
              >
                {(aria) => (
                  <PasswordInput
                    id="reset-password"
                    name="newPassword"
                    autoComplete="new-password"
                    className="max-sm:h-11"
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

        <form.Field
          name="confirmPassword"
          validators={{
            onBlur: ({ value }) =>
              value === form.getFieldValue("newPassword")
                ? undefined
                : "Passwords do not match",
          }}
        >
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;

            return (
              <FormField
                id="reset-confirm-password"
                label="Confirm new password"
                error={error}
              >
                {(aria) => (
                  <PasswordInput
                    id="reset-confirm-password"
                    name="confirmPassword"
                    autoComplete="new-password"
                    className="max-sm:h-11"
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

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={resetMutation.isPending}
        >
          {resetMutation.isPending ? (
            <>
              <Loader2 aria-hidden="true" className="animate-spin" />
              Resetting password
            </>
          ) : (
            "Set new password"
          )}
        </Button>
      </form>

      <p className="border-t border-border pt-5 text-sm text-muted-foreground">
        Need a new code?{" "}
        <Link
          href="/forgot-password"
          className="font-medium text-foreground underline underline-offset-4 decoration-border-strong hover:decoration-foreground"
        >
          Request another
        </Link>
      </p>
    </div>
  );
}
