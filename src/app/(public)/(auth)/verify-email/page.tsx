import type { Metadata } from "next";
import VerifyEmailForm from "@/components/form/verify-email-form";

export const metadata: Metadata = {
  title: "Confirm your email",
  description: "Enter the 6-digit code sent to your email.",
};

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string | string[] }>;
}) {
  const params = await searchParams;
  const email = typeof params.email === "string" ? params.email : undefined;

  return <VerifyEmailForm email={email} />;
}
