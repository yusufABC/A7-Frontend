import type { Metadata } from "next";
import ForgotPasswordForm from "@/components/form/forgot-password-form";

export const metadata: Metadata = {
  title: "Reset your password",
  description: "Request a 6-digit code to reset your password.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
