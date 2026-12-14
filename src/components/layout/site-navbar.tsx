"use client";

import { cn } from "cn";
import { LayoutDashboard, Loader2, LogOut } from "lucide-react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useLogout, useMe } from "@/hooks/auth";
import { getApiErrorMessage } from "@/lib/apiError";
import { getRoleHome } from "@/lib/role-home";
import { ROLE_LABELS } from "@/types";

const ON_GRAPHITE_OUTLINE =
  "border-graphite-hover bg-transparent text-white hover:bg-graphite-hover hover:text-white";
const ON_GRAPHITE_GHOST =
  "text-graphite-text hover:bg-graphite-hover hover:text-white";

/**
 * Public navbar for the signed-out and signed-in states. Signed-out links
 * render immediately; a cached session swaps in the account actions as soon
 * as `/auth/me` answers.
 */
export function SiteNavbar() {
  const { data: user } = useMe();
  const logoutMutation = useLogout();

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        toast.add({
          type: "success",
          title: "Signed out",
          description: "Your session cookies were cleared.",
        });
      },
      onError: (error) => {
        toast.add({
          type: "error",
          title: "Can't sign out",
          description: getApiErrorMessage(error),
        });
      },
    });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-graphite-hover bg-graphite">
      <div className="mx-auto flex h-14 w-full max-w-[1120px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-sm text-white"
        >
          <span
            aria-hidden="true"
            className="h-5 w-[3px] rounded-full bg-primary"
          />
          <span className="font-mono text-sm font-semibold">FSMS</span>
        </Link>
        <span className="hidden font-mono text-xs text-graphite-text md:inline">
          Field service management
        </span>

        <nav aria-label="Account" className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              <div className="flex min-w-0 flex-col items-end leading-tight">
                <span className="max-w-[12ch] truncate text-sm font-medium text-white sm:max-w-[20ch]">
                  {user.name}
                </span>
                <span className="font-mono text-xs text-graphite-text">
                  {ROLE_LABELS[user.role]}
                </span>
              </div>

              <Link
                href={getRoleHome(user.role)}
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  ON_GRAPHITE_OUTLINE,
                  "max-sm:h-11 max-sm:w-11 max-sm:px-0 sm:px-3",
                )}
              >
                <LayoutDashboard aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">Dashboard</span>
              </Link>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                disabled={logoutMutation.isPending}
                className={cn(
                  ON_GRAPHITE_GHOST,
                  "max-sm:h-11 max-sm:w-11 max-sm:px-0",
                )}
              >
                {logoutMutation.isPending ? (
                  <Loader2 aria-hidden="true" className="animate-spin" />
                ) : (
                  <LogOut aria-hidden="true" />
                )}
                <span className="sr-only sm:not-sr-only">
                  {logoutMutation.isPending ? "Signing out" : "Log out"}
                </span>
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  ON_GRAPHITE_GHOST,
                  "max-sm:h-11",
                )}
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className={cn(buttonVariants({ size: "sm" }), "max-sm:h-11")}
              >
                <span className="sm:hidden">Sign up</span>
                <span className="hidden sm:inline">Create account</span>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
