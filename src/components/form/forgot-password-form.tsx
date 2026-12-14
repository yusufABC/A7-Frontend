"use client";

import { useForm } from "@tanstack/react-form";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import AuthHeader from "@/components/auth/auth-header";
import { FormField, fieldErrorMessage } from "@/components/form/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { useForgotPassword } from "@/hooks/auth";
import { getApiErrorMessage } from "@/lib/apiError";
import { emailField, forgotPasswordSchema } from "@/validation/auth.validation";

export default function ForgotPasswordForm() {
  const forgotMutation = useForgotPassword();

  const form = useForm({
    defaultValues: { email: "" },
    validators: { onSubmit: forgotPasswordSchema },
    onSubmit: ({ value }) => {
      forgotMutation.mutate(value, {
        onSuccess: () => {
          toast.add({
            type: "success",
            title: "Reset code sent",
            description: `Check ${value.email} for the 6-digit code.`,
          });
        },
        onError: (error) => {
          toast.add({
            type: "error",
            title: "Can't send the code",
            description: getApiErrorMessage(error),
          });
        },
      });
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <AuthHeader
        title="Reset your password"
        description="Enter the email on your account. We send a 6-digit code that expires after 5 minutes."
      />

      <form
        noValidate
        aria-busy={forgotMutation.isPending}
        onSubmit={(event) => {
          event.preventDefault();
          form.handleSubmit();
        }}
        className="flex flex-col gap-5"
      >
        <form.Field name="email" validators={{ onBlur: emailField }}>
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;

            return (
              <FormField id="forgot-email" label="Email" error={error}>
                {(aria) => (
                  <Input
                    id="forgot-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="you@company.com"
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
          disabled={forgotMutation.isPending}
        >
          {forgotMutation.isPending ? (
            <>
              <Loader2 aria-hidden="true" className="animate-spin" />
              Sending code
            </>
          ) : (
            "Send reset code"
          )}
        </Button>
      </form>

      <p className="border-t border-border pt-5 text-sm text-muted-foreground">
        Remembered it?{" "}
        <Link
          href="/login"
          className="font-medium text-foreground underline underline-offset-4 decoration-border-strong hover:decoration-foreground"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
