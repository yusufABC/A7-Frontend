"use client";

import { useForm } from "@tanstack/react-form";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import AuthHeader from "@/components/auth/auth-header";
import { FormField, fieldErrorMessage } from "@/components/form/field";
import { PasswordInput } from "@/components/form/password-input";
import { GoogleLoginButton } from "@/components/modules/google-login/google-login";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { useLogin } from "@/hooks/auth";
import { getApiErrorMessage } from "@/lib/apiError";
import { loginSchema } from "@/validation/auth.validation";

export default function LoginForm({ nextPath }: { nextPath?: string | null }) {
  const loginMutation = useLogin(nextPath);

  const form = useForm({
    defaultValues: { email: "", password: "" },
    validators: { onSubmit: loginSchema },
    onSubmit: ({ value }) => {
      loginMutation.mutate(value, {
        onSuccess: () => {
          toast.add({
            type: "success",
            title: "Signed in",
            description: "Your session is ready.",
          });
        },
        onError: (error) => {
          toast.add({
            type: "error",
            title: "Can't sign in",
            description: getApiErrorMessage(error),
          });
        },
      });
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <AuthHeader
        title="Sign in"
        description="Use the email and password on your account. Google sign-in creates a customer account; staff sign in here."
      />

      <form
        noValidate
        aria-busy={loginMutation.isPending}
        onSubmit={(event) => {
          event.preventDefault();
          form.handleSubmit();
        }}
        className="flex flex-col gap-5"
      >
        <form.Field
          name="email"
          validators={{ onBlur: loginSchema.shape.email }}
        >
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;

            return (
              <FormField id="login-email" label="Email" error={error}>
                {(aria) => (
                  <Input
                    id="login-email"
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

        <form.Field
          name="password"
          validators={{ onBlur: loginSchema.shape.password }}
        >
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;

            return (
              <FormField id="login-password" label="Password" error={error}>
                {(aria) => (
                  <PasswordInput
                    id="login-password"
                    name="password"
                    autoComplete="current-password"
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

        <div className="flex justify-end">
          <Link
            href="/forgot-password"
            className="text-sm font-medium text-foreground underline underline-offset-4 decoration-border-strong hover:decoration-foreground"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={loginMutation.isPending}
        >
          {loginMutation.isPending ? (
            <>
              <Loader2 aria-hidden="true" className="animate-spin" />
              Signing in
            </>
          ) : (
            "Sign in"
          )}
        </Button>
      </form>

      <div className="flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted-foreground">or</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <GoogleLoginButton nextPath={nextPath} />

      <p className="border-t border-border pt-5 text-sm text-muted-foreground">
        New to FSMS?{" "}
        <Link
          href="/register"
          className="font-medium text-foreground underline underline-offset-4 decoration-border-strong hover:decoration-foreground"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
