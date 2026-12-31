"use client";

import { ChevronLeft, ChevronRight, CircleAlert } from "lucide-react";
import { useState } from "react";
import { RatingStars } from "@/components/modules/public/rating-stars";
import { UserAvatar } from "@/components/modules/public/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTechnicianFeedbacks } from "@/hooks/feedback.hook";
import { getApiErrorMessage } from "@/lib/apiError";
import { formatDate } from "@/lib/format";

const PAGE_SIZE = 5;

/**
 * Public reviews with real pagination from the API. The current page stays on
 * screen while the next one loads, and the count comes from the aggregate on
 * the profile when available.
 */
export function ReviewList({
  technicianId,
  totalReviews,
}: {
  technicianId: string;
  totalReviews: number;
}) {
  const [page, setPage] = useState(1);
  const { data, isPending, isError, error, refetch, isFetching } =
    useTechnicianFeedbacks(technicianId, { page, limit: PAGE_SIZE });

  const reviews = data?.data ?? [];
  const meta = data?.meta;

  return (
    <section
      aria-labelledby="reviews-heading"
      aria-busy={isFetching}
      className="rounded-lg border border-border bg-surface"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <h2 id="reviews-heading" className="text-lg text-foreground">
          Reviews
        </h2>
        <Badge variant="outline">
          <span className="font-mono tabular-nums">{totalReviews}</span>
          {totalReviews === 1 ? "review" : "reviews"}
        </Badge>
      </div>

      {isPending ? (
        <ul aria-hidden="true" className="divide-y divide-border">
          {[0, 1, 2].map((row) => (
            <li key={row} className="flex flex-col gap-2 px-5 py-4">
              <div className="flex items-center gap-2">
                <Skeleton className="size-8 rounded-full" />
                <Skeleton className="h-3 w-28" />
                <Skeleton className="ml-auto h-3 w-24" />
              </div>
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </li>
          ))}
        </ul>
      ) : null}

      {isError ? (
        <div className="px-5 py-5">
          <p className="flex items-center gap-2 text-sm font-semibold text-signal-danger">
            <CircleAlert aria-hidden="true" className="size-4" />
            Can&apos;t load reviews.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {getApiErrorMessage(error)}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => void refetch()}
            disabled={isFetching}
          >
            Retry
          </Button>
        </div>
      ) : null}

      {!isPending && !isError && reviews.length === 0 ? (
        <div className="px-5 py-6">
          <p className="text-sm font-medium text-foreground">No reviews yet.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Reviews appear here after a completed job.
          </p>
        </div>
      ) : null}

      {!isPending && !isError && reviews.length > 0 ? (
        <>
          <ul className="divide-y divide-border">
            {reviews.map((review) => (
              <li key={review.id} className="px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <UserAvatar
                      name={review.customer.name}
                      imageUrl={review.customer.imageUrl}
                      size="sm"
                    />
                    <p className="min-w-0 truncate text-sm font-medium text-foreground">
                      {review.customer.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <RatingStars rating={review.rating} />
                    <span className="font-mono text-xs tabular-nums text-muted-foreground">
                      {review.rating}/5
                    </span>
                  </div>
                </div>

                {review.comment ? (
                  <p className="mt-2 max-w-[68ch] text-sm text-foreground">
                    {review.comment}
                  </p>
                ) : null}

                <p className="mt-2 font-mono text-xs text-muted-foreground">
                  {formatDate(review.createdAt)}
                </p>
              </li>
            ))}
          </ul>

          {meta && meta.totalPages > 1 ? (
            <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || isFetching}
              >
                <ChevronLeft aria-hidden="true" />
                Previous
              </Button>
              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                Page {meta.page} of {meta.totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setPage((current) => Math.min(meta.totalPages, current + 1))
                }
                disabled={page >= meta.totalPages || isFetching}
              >
                Next
                <ChevronRight aria-hidden="true" />
              </Button>
            </div>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
