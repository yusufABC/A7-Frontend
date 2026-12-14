"use client";

import { useForm } from "@tanstack/react-form";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import AuthHeader from "@/components/auth/auth-header";
import {
  FormAlert,
  FormField,
  fieldErrorMessage,
} from "@/components/form/field";
import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { toast } from "@/components/ui/toast";
import { useRegister, useVerifyEmail } from "@/hooks/auth";
import { getApiErrorMessage } from "@/lib/apiError";
import { readPendingRegistration } from "@/lib/pending-registration";
import type { RegisterPayload } from "@/types";
import { otpField, verifyEmailSchema } from "@/validation/auth.validation";

const CODE_SLOTS = [0, 1, 2, 3, 4, 5];

export default function VerifyEmailForm({ email }: { email?: string }) {
  const verifyMutation = useVerifyEmail();
  const resendMutation = useRegister();
  const [pending, setPending] = useState<RegisterPayload | null>(null);

  useEffect(() => {
    setPending(readPendingRegistration());
  }, []);

  const form = useForm({
    defaultValues: { email: email ?? "", otp: "" },
    validators: { onSubmit: verifyEmailSchema },
    onSubmit: ({ value }) => {
      verifyMutation.mutate(
        { email: value.email, otp: value.otp },
        {
          onSuccess: () => {
            toast.add({
              type: "success",
              title: "Email confirmed",
              description: "Your account is ready. Opening your workspace.",
            });
          },
          onError: (error) => {
            toast.add({
              type: "error",
              title: "Can't confirm this code",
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
          title="Confirm your email"
          description="This step needs the email address you registered with."
        />
        <FormAlert variant="error">
          <p>
            The address is missing from this link.{" "}
            <Link
              href="/register"
              className="font-medium underline underline-offset-4"
            >
              Register again
            </Link>{" "}
            to get a new code.
          </p>
        </FormAlert>
      </div>
    );
  }

  const canResend = pending !== null && pending.email === email;

  const handleResend = () => {
    if (!pending) return;

    resendMutation.mutate(pending, {
      onSuccess: () => {
        form.resetField("otp");
        toast.add({
          type: "success",
          title: "Code sent again",
          description: `Check ${pending.email} for the new 6-digit code.`,
        });
      },
      onError: (error) => {
        toast.add({
          type: "error",
          title: "Can't send another code",
          description: getApiErrorMessage(error),
        });
      },
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <AuthHeader
        title="Confirm your email"
        description={
          <>
            Enter the 6-digit code we sent to{" "}
            <span className="font-medium text-foreground">{email}</span>. It
            expires after 5 minutes.
          </>
        }
      />

      <form
        noValidate
        aria-busy={verifyMutation.isPending}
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
              <FormField
                id="verify-otp"
                label="Verification code"
                error={error}
              >
                {(aria) => (
                  <InputOTP
                    id="verify-otp"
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

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={verifyMutation.isPending}
        >
          {verifyMutation.isPending ? (
            <>
              <Loader2 aria-hidden="true" className="animate-spin" />
              Verifying
            </>
          ) : (
            "Verify email"
          )}
        </Button>
      </form>

      <div className="flex flex-col gap-3 border-t border-border pt-5">
        <p className="text-sm text-muted-foreground">Didn&apos;t get a code?</p>

        {canResend ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-fit"
            disabled={resendMutation.isPending}
            onClick={handleResend}
          >
            {resendMutation.isPending ? (
              <>
                <Loader2 aria-hidden="true" className="animate-spin" />
                Sending code
              </>
            ) : (
              "Send code again"
            )}
          </Button>
        ) : (
          <p className="text-sm text-muted-foreground">
            We can&apos;t find your registration in this browser.{" "}
            <Link
              href="/register"
              className="font-medium text-foreground underline underline-offset-4 decoration-border-strong hover:decoration-foreground"
            >
              Register again
            </Link>{" "}
            to get a new code.
          </p>
        )}
      </div>
    </div>
  );
}
