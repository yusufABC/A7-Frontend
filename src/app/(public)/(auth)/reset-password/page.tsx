import type { Metadata } from "next";
import ResetPasswordForm from "@/components/form/reset-password-form";

export const metadata: Metadata = {
  title: "Choose a new password",
  description: "Enter your reset code and choose a new password.",
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string | string[] }>;
}) {
  const params = await searchParams;
  const email = typeof params.email === "string" ? params.email : undefined;

  return <ResetPasswordForm email={email} />;
}
