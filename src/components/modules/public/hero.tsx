"use client";

import { cn } from "cn";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Badge, BadgeDot } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { useMe } from "@/hooks/auth";
import { getRoleHome } from "@/lib/role-home";

const FLOW = [
  {
    status: "Approved",
    variant: "info" as const,
    detail: "A manager confirms the request and the scope.",
  },
  {
    status: "Assigned",
    variant: "assigned" as const,
    detail: "A technician with the right skill takes the job.",
  },
  {
    status: "In progress",
    variant: "warning" as const,
    detail: "Arrival and work updates stay on the job record.",
  },
  {
    status: "Completed",
    variant: "success" as const,
    detail: "The work is done and the invoice is issued.",
  },
  {
    status: "Paid",
    variant: "done" as const,
    detail: "Payment closes the job, ready for feedback.",
  },
];

/**
 * Text-led hero: one clear primary action, one secondary depending on session
 * state, and a status panel that shows the actual states a request moves
 * through. The panel is the one memorable visual on the page.
 */
export function Hero() {
  const { data: user } = useMe();

  return (
    <section className="border-b border-border bg-surface">
      <div className="mx-auto grid w-full max-w-[1120px] gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-16 lg:px-8 lg:py-20">
        <div className="max-w-[58ch]">
          <h1 className="text-2xl text-foreground sm:text-3xl">
            Field work from request to invoice, tracked in one place.
          </h1>
          <p className="mt-4 text-md text-muted-foreground">
            Browse the service catalog with base prices and typical durations.
            Send a request, follow every status change, and pay after the work
            is done.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/services"
              className={cn(buttonVariants({ size: "lg" }), "max-sm:w-full")}
            >
              Browse services
              <ArrowRight aria-hidden="true" />
            </Link>
            {user ? (
              <Link
                href={getRoleHome(user.role)}
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "max-sm:w-full",
                )}
              >
                Open dashboard
              </Link>
            ) : (
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "max-sm:w-full",
                )}
              >
                Create an account
              </Link>
            )}
          </div>

          <p className="mt-4 font-mono text-xs text-muted-foreground">
            No account needed to browse. Sign in to send a request.
          </p>
        </div>

        <div className="rounded-lg border border-border bg-background">
          <div className="flex items-baseline justify-between gap-3 border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold text-foreground">
              What you can track
            </h2>
            <span className="font-mono text-xs text-muted-foreground">
              {FLOW.length} states
            </span>
          </div>
          <ol className="divide-y divide-border">
            {FLOW.map((item) => (
              <li key={item.status} className="flex flex-col gap-1.5 px-4 py-3">
                <Badge variant={item.variant}>
                  <BadgeDot />
                  {item.status}
                </Badge>
                <p className="text-sm text-muted-foreground">{item.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
