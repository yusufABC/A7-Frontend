"use client";

import type { ReactNode } from "react";
import { AccessDenied } from "@/components/auth/access-denied";
import { AuthLoading } from "@/components/auth/auth-loading";
import { useMe } from "@/hooks/auth";
import type { Role } from "@/types";

/**
 * Role gate for a dashboard area. It sits inside `AuthGuard`, so a missing
 * session is already being redirected; here only the role is decided.
 */
export function RoleGuard({
  roles,
  children,
}: {
  roles: Role[];
  children: ReactNode;
}) {
  const { data: user, isPending, isError } = useMe();

  if (isPending) return <AuthLoading />;
  if (isError || !user) {
    return <AuthLoading label="Redirecting to sign in" />;
  }

  if (!roles.includes(user.role)) {
    return <AccessDenied role={user.role} />;
  }

  return <>{children}</>;
}
