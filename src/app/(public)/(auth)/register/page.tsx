import type { Metadata } from "next";
import RegisterForm from "@/components/form/register-form";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create a customer account and confirm your email address.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
