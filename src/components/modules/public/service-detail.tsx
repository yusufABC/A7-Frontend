"use client";

import { cn } from "cn";
import { CircleAlert, CircleCheck } from "lucide-react";
import Link from "next/link";
import { Breadcrumb } from "@/components/modules/public/breadcrumb";
import { ErrorPanel } from "@/components/modules/public/error-panel";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMe } from "@/hooks/auth";
import { useService } from "@/hooks/service/use-service";
import { getApiErrorMessage, getApiStatusCode } from "@/lib/apiError";
import { formatDuration, formatMoney } from "@/lib/format";
import { getRoleHome } from "@/lib/role-home";

const BEFORE_YOU_REQUEST = [
  "A manager reviews the request and confirms the scope.",
  "You approve the estimate before any work starts.",
  "Payment is due after the work is completed and the invoice is issued.",
] as const;

function serviceRequestHref(serviceId: string): string {
  return `/customer/requests/new?serviceId=${serviceId}`;
}

/**
 * Service detail: main column for the scope, 320 px side column for price and
 * the single primary action. The action follows the session and role — guests
 * sign in first with `?next=` preserved, staff never get a booking button.
 */
export function ServiceDetail({ serviceId }: { serviceId: string }) {
  const {
    data: service,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useService(serviceId);
  const { data: user } = useMe();

  const notFound = isError && getApiStatusCode(error) === 404;

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <Breadcrumb
        items={[
          { label: "Services", href: "/services" },
          { label: service?.name ?? "Service details" },
        ]}
      />

      {isPending ? (
        <div aria-hidden="true" className="mt-5">
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="mt-4 h-8 w-2/3" />
          <Skeleton className="mt-3 h-4 w-full max-w-[60ch]" />
          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="space-y-3">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-5/6" />
              <Skeleton className="h-3 w-4/6" />
            </div>
            <Skeleton className="h-64 w-full rounded-lg" />
          </div>
        </div>
      ) : null}

      {notFound ? (
        <div className="mt-6 rounded-lg border border-border bg-surface p-6">
          <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <CircleAlert
              aria-hidden="true"
              className="size-4 text-signal-danger"
            />
            This service isn&apos;t available.
          </p>
          <p className="mt-2 max-w-[60ch] text-sm text-muted-foreground">
            It may have been removed or set to inactive. The rest of the catalog
            is still open.
          </p>
          <Link
            href="/services"
            className={cn(buttonVariants({ variant: "outline" }), "mt-4")}
          >
            Back to services
          </Link>
        </div>
      ) : null}

      {isError && !notFound ? (
        <div className="mt-6">
          <ErrorPanel
            title="Can't load this service."
            message={getApiErrorMessage(error)}
            onRetry={() => void refetch()}
            isRetrying={isFetching}
          />
        </div>
      ) : null}

      {service ? (
        <>
          <header className="mt-4 max-w-[68ch]">
            <Badge variant="outline">{service.requiredSkill}</Badge>
            <h1 className="mt-3 text-2xl text-foreground sm:text-3xl">
              {service.name}
            </h1>
            <p className="mt-3 text-md text-muted-foreground">
              {service.description ??
                "No description provided for this service yet."}
            </p>
          </header>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
            <section
              aria-labelledby="before-heading"
              className="border-t border-border pt-6"
            >
              <h2 id="before-heading" className="text-lg text-foreground">
                Before you request
              </h2>
              <ul className="mt-4 flex max-w-[68ch] flex-col gap-3">
                {BEFORE_YOU_REQUEST.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm">
                    <CircleCheck
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                    />
                    <span className="text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <aside className="lg:sticky lg:top-20">
              <div className="rounded-lg border border-border bg-surface p-5">
                <p className="text-xs font-medium text-muted-foreground">
                  Base price
                </p>
                <p className="mt-1 font-mono text-2xl tabular-nums text-foreground">
                  {formatMoney(service.basePriceAmount)}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  The final amount is confirmed in the estimate.
                </p>

                <dl className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-xs font-medium text-muted-foreground">
                      Typical duration
                    </dt>
                    <dd className="font-mono text-sm tabular-nums text-foreground">
                      {formatDuration(service.estimatedDurationMinutes)}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-xs font-medium text-muted-foreground">
                      Required skill
                    </dt>
                    <dd className="text-sm text-foreground">
                      {service.requiredSkill}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5">
                  {!user ? (
                    <>
                      <Link
                        href={`/login?next=${encodeURIComponent(
                          serviceRequestHref(service.id),
                        )}`}
                        className={cn(buttonVariants({ size: "lg" }), "w-full")}
                      >
                        Sign in to request
                      </Link>
                      <p className="mt-2 text-sm text-muted-foreground">
                        You&apos;ll come back to this service after signing in.
                      </p>
                    </>
                  ) : user.role === "CUSTOMER" ? (
                    <>
                      <Link
                        href={serviceRequestHref(service.id)}
                        className={cn(buttonVariants({ size: "lg" }), "w-full")}
                      >
                        Request this service
                      </Link>
                      <p className="mt-2 text-sm text-muted-foreground">
                        The request opens with this service already selected.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="rounded-md border border-border bg-surface-muted px-3 py-2.5 text-sm text-muted-foreground">
                        Only customer accounts can create service requests.
                      </p>
                      <Link
                        href={getRoleHome(user.role)}
                        className={cn(
                          buttonVariants({ variant: "outline" }),
                          "mt-3 w-full",
                        )}
                      >
                        Open dashboard
                      </Link>
                    </>
                  )}
                </div>
              </div>

              <Link
                href="/services"
                className="mt-4 inline-flex text-sm font-medium text-foreground underline-offset-4 hover:underline"
              >
                Back to all services
              </Link>
            </aside>
          </div>
        </>
      ) : null}
    </div>
  );
}
