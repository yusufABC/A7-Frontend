"use client";

import { cn } from "cn";
import { LayoutDashboard, Loader2, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserAvatar } from "@/components/modules/public/user-avatar";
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

const NAV_LINKS = [
  { href: "/", label: "Home", hideOnMobile: true },
  { href: "/services", label: "Services", hideOnMobile: false },
] as const;

/**
 * Public header. Graphite chrome with the amber active marker, primary nav on
 * the left, and the account state on the right: sign-in links for guests,
 * avatar plus dashboard and sign-out for signed-in users.
 */
export function PublicHeader() {
  const pathname = usePathname();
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
      <div className="mx-auto flex h-14 w-full max-w-[1120px] items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-sm text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <span
            aria-hidden="true"
            className="h-5 w-[3px] rounded-full bg-primary"
          />
          <span className="font-mono text-sm font-semibold">FSMS</span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative inline-flex min-h-9 items-center rounded-sm px-2.5 text-sm font-medium text-graphite-text transition-colors hover:bg-graphite-hover hover:text-white max-sm:min-h-11",
                  link.hideOnMobile && "max-sm:hidden",
                  active && "bg-graphite-hover text-white",
                )}
              >
                {link.label}
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2.5 -bottom-px h-0.5 rounded-full bg-primary"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <nav
          aria-label="Account"
          className="ml-auto flex items-center gap-1 sm:gap-2"
        >
          {user ? (
            <>
              <Link
                href={getRoleHome(user.role)}
                aria-label={`Open ${ROLE_LABELS[user.role]} dashboard`}
                className="flex size-10 items-center justify-center rounded-full hover:bg-graphite-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring max-sm:size-11"
              >
                <UserAvatar
                  name={user.name}
                  imageUrl={user.imageUrl}
                  size="sm"
                />
              </Link>

              <span className="hidden min-w-0 flex-col items-end leading-tight md:flex">
                <span className="max-w-[20ch] truncate text-sm font-medium text-white">
                  {user.name}
                </span>
                <span className="font-mono text-xs text-graphite-text">
                  {ROLE_LABELS[user.role]}
                </span>
              </span>

              <Link
                href={getRoleHome(user.role)}
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  ON_GRAPHITE_OUTLINE,
                  "hidden md:inline-flex",
                )}
              >
                <LayoutDashboard aria-hidden="true" />
                Dashboard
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
