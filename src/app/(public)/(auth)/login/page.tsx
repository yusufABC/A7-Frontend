import type { Metadata } from "next";
import { GuestOnly } from "@/components/auth/guest-only";
import LoginForm from "@/components/form/login-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to the FSMS dispatch desk.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  const nextPath = Array.isArray(next) ? next[0] : next;

  return (
    <GuestOnly>
      <LoginForm nextPath={nextPath} />
    </GuestOnly>
  );
}
