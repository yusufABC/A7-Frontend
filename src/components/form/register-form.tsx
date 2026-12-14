"use client";

import { useForm } from "@tanstack/react-form";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import AuthHeader from "@/components/auth/auth-header";
import { FormField, fieldErrorMessage } from "@/components/form/field";
import { PasswordInput } from "@/components/form/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { useRegister } from "@/hooks/auth";
import { getApiErrorMessage } from "@/lib/apiError";
import {
  emailField,
  nameField,
  passwordField,
  phoneField,
  registerSchema,
} from "@/validation/auth.validation";

export default function RegisterForm() {
  const registerMutation = useRegister();

  const form = useForm({
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
    validators: { onSubmit: registerSchema },
    onSubmit: ({ value }) => {
      registerMutation.mutate(
        {
          name: value.name,
          email: value.email,
          phone: value.phone,
          password: value.password,
        },
        {
          onSuccess: () => {
            toast.add({
              type: "success",
              title: "Verification code sent",
              description: `Check ${value.email} for the 6-digit code.`,
            });
          },
          onError: (error) => {
            toast.add({
              type: "error",
              title: "Can't create the account",
              description: getApiErrorMessage(error),
            });
          },
        },
      );
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <AuthHeader
        title="Create an account"
        description="We email a 6-digit code to confirm your address. The code expires after 5 minutes."
      />

      <form
        noValidate
        aria-busy={registerMutation.isPending}
        onSubmit={(event) => {
          event.preventDefault();
          form.handleSubmit();
        }}
        className="flex flex-col gap-5"
      >
        <form.Field name="name" validators={{ onBlur: nameField }}>
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;

            return (
              <FormField id="register-name" label="Full name" error={error}>
                {(aria) => (
                  <Input
                    id="register-name"
                    name="name"
                    autoComplete="name"
                    placeholder="Rafiul Islam"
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

        <form.Field name="email" validators={{ onBlur: emailField }}>
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;

            return (
              <FormField id="register-email" label="Email" error={error}>
                {(aria) => (
                  <Input
                    id="register-email"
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

        <form.Field name="phone" validators={{ onBlur: phoneField }}>
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;

            return (
              <FormField
                id="register-phone"
                label="Phone"
                hint="Used to reach you about scheduled visits."
                error={error}
              >
                {(aria) => (
                  <Input
                    id="register-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="+880 1700 000000"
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

        <form.Field name="password" validators={{ onBlur: passwordField }}>
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;

            return (
              <FormField
                id="register-password"
                label="Password"
                hint="At least 8 characters, with one letter and one number."
                error={error}
              >
                {(aria) => (
                  <PasswordInput
                    id="register-password"
                    name="password"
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
              value === form.getFieldValue("password")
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
                id="register-confirm-password"
                label="Confirm password"
                error={error}
              >
                {(aria) => (
                  <PasswordInput
                    id="register-confirm-password"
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
          disabled={registerMutation.isPending}
        >
          {registerMutation.isPending ? (
            <>
              <Loader2 aria-hidden="true" className="animate-spin" />
              Creating account
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </form>

      <p className="border-t border-border pt-5 text-sm text-muted-foreground">
        Already registered?{" "}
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
