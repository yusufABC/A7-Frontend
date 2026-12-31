"use client";

import { AccessDenied } from "@/components/auth/access-denied";
import { AuthLoading } from "@/components/auth/auth-loading";
import { useMe } from "@/hooks/auth";

/**
 * Explicit 403 target. The dashboard layout already guards the session, so
 * here we only resolve the account's own role to offer a safe way back.
 */
export default function ForbiddenPage() {
  const { data: user, isPending, isError } = useMe();

  if (isPending) return <AuthLoading />;
  if (isError || !user) {
    return <AuthLoading label="Redirecting to sign in" />;
  }

  return <AccessDenied role={user.role} />;
}
