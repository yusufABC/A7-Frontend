"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { useMe } from "@/hooks/auth";
import { getRoleHome } from "@/lib/role-home";

/**
 * Keeps signed-in users off the sign-in page and sends them to their role.
 * The form renders immediately; the session probe runs in the background so a
 * slow or offline API never blocks sign-in.
 */
export function GuestOnly({ children }: { children: ReactNode }) {
  const { data: user } = useMe();
  const router = useRouter();

  useEffect(() => {
    if (user) router.replace(getRoleHome(user.role));
  }, [user, router]);

  if (user) {
    return (
      <output className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">
          You&apos;re already signed in. Opening your workspace.
        </p>
        <Link
          href={getRoleHome(user.role)}
          className="w-fit text-sm font-medium text-foreground underline underline-offset-4 decoration-border-strong hover:decoration-foreground"
        >
          Continue to your dashboard
        </Link>
      </output>
    );
  }

  return <>{children}</>;
}
