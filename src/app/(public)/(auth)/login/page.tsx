import type { Metadata } from "next";
import { GuestOnly } from "@/components/auth/guest-only";
import LoginForm from "@/components/form/login-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to the FSMS dispatch desk.",
};

export default function LoginPage() {
  return (
    <GuestOnly>
      <LoginForm />
    </GuestOnly>
  );
}
