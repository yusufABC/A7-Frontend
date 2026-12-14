"use client";

import { cn } from "cn";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { useMe } from "@/hooks/auth";
import { getRoleHome } from "@/lib/role-home";

/**
 * Closing invitation that matches the session: guests create an account,
 * customers go back to their workspace, staff return to their dashboard.
 */
export function ClosingCta() {
  const { data: user } = useMe();

  const copy = !user
    ? {
        title: "Have a job that needs a technician?",
        detail:
          "Create an account, pick a service, and send a request in a few minutes.",
        action: "Create an account",
        href: "/register",
      }
    : user.role === "CUSTOMER"
      ? {
          title: "Ready for the next job?",
          detail:
            "Send a request from your workspace and follow it through dispatch.",
          action: "Open dashboard",
          href: getRoleHome(user.role),
        }
      : {
          title: "Looking over the catalog?",
          detail:
            "Prices and durations are public. Sign in to your dashboard to run the queue.",
          action: "Open dashboard",
          href: getRoleHome(user.role),
        };

  return (
    <section className="mx-auto w-full max-w-[1120px] px-4 pb-12 sm:px-6 lg:px-8 lg:pb-16">
      <div className="flex flex-col gap-5 rounded-lg border border-border bg-surface-muted px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:px-8">
        <div className="max-w-[52ch]">
          <h2 className="text-lg text-foreground">{copy.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{copy.detail}</p>
        </div>
        <Link
          href={copy.href}
          className={cn(
            buttonVariants({ size: "lg" }),
            "max-sm:w-full sm:shrink-0",
          )}
        >
          {copy.action}
        </Link>
      </div>
    </section>
  );
}
