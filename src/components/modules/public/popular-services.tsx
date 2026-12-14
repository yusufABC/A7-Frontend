"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ErrorPanel } from "@/components/modules/public/error-panel";
import { Skeleton } from "@/components/ui/skeleton";
import { useServices } from "@/hooks/service/use-services";
import { getApiErrorMessage } from "@/lib/apiError";
import { formatDuration, formatMoney } from "@/lib/format";

const PREVIEW_COUNT = 6;

/**
 * "Popular services" reads as a dispatch register: one bordered panel, ruled
 * rows, prices right-aligned in mono. First six active services only.
 */
export function PopularServices() {
  const { data, isPending, isError, error, refetch, isFetching } =
    useServices();
  const services = (data ?? []).slice(0, PREVIEW_COUNT);

  return (
    <section
      aria-labelledby="popular-services-heading"
      className="mx-auto w-full max-w-[1120px] px-4 pb-12 sm:px-6 lg:px-8 lg:pb-16"
    >
      <div className="flex flex-col gap-2 border-b border-border pb-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
        <h2 id="popular-services-heading" className="text-xl text-foreground">
          Popular services
        </h2>
        <Link
          href="/services"
          className="inline-flex items-center gap-1 text-sm font-medium text-foreground underline-offset-4 hover:underline"
        >
          View all services
          <ArrowUpRight aria-hidden="true" className="size-3.5" />
        </Link>
      </div>

      <div className="mt-6">
        {isPending ? (
          <ul
            aria-hidden="true"
            className="divide-y divide-border rounded-lg border border-border bg-surface"
          >
            {[0, 1, 2, 3, 4, 5].map((row) => (
              <li
                key={row}
                className="flex items-center gap-4 px-4 py-4 sm:px-5"
              >
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <Skeleton className="h-4 w-48 max-w-full" />
                  <Skeleton className="h-3 w-64 max-w-full" />
                </div>
                <Skeleton className="h-4 w-20" />
              </li>
            ))}
          </ul>
        ) : null}

        {isError ? (
          <ErrorPanel
            title="Can't load the service catalog."
            message={getApiErrorMessage(error)}
            onRetry={() => void refetch()}
            isRetrying={isFetching}
          />
        ) : null}

        {!isPending && !isError && services.length === 0 ? (
          <div className="rounded-lg border border-border bg-surface px-5 py-8">
            <p className="text-sm font-medium text-foreground">
              No services are published yet.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              The catalog is being set up. Check back soon.
            </p>
          </div>
        ) : null}

        {!isPending && !isError && services.length > 0 ? (
          <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
            {services.map((service) => (
              <li key={service.id}>
                <Link
                  href={`/services/${service.id}`}
                  className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-4 transition-colors hover:bg-accent focus-visible:bg-accent sm:px-5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground sm:text-md">
                      {service.name}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">
                      {service.description ??
                        "No description provided for this service yet."}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-mono text-sm tabular-nums text-foreground">
                        {formatMoney(service.basePriceAmount)}
                      </p>
                      <p className="mt-0.5 flex flex-wrap justify-end gap-x-1.5 font-mono text-xs tabular-nums text-muted-foreground">
                        <span className="whitespace-nowrap">
                          {formatDuration(service.estimatedDurationMinutes)}
                        </span>
                        <span className="whitespace-nowrap">
                          <span aria-hidden="true">· </span>
                          {service.requiredSkill}
                        </span>
                      </p>
                    </div>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="hidden size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 sm:block"
                    />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
