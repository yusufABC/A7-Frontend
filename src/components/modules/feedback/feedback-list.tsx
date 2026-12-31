"use client";

import {
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  MessageSquareText,
} from "lucide-react";
import { useState } from "react";
import { ErrorPanel } from "@/components/modules/public/error-panel";
import { RatingStars } from "@/components/modules/public/rating-stars";
import { UserAvatar } from "@/components/modules/public/user-avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyFeedbacks } from "@/hooks/feedback.hook";
import { useMyTechnicianProfile } from "@/hooks/technician";
import { getApiErrorMessage } from "@/lib/apiError";
import { formatDate, formatRating } from "@/lib/format";

const PAGE_SIZE = 10;

/** Technician reviews page: rating summary plus the paginated review list. */
export function FeedbackList() {
  const profile = useMyTechnicianProfile();
  const [page, setPage] = useState(1);
  const query = useMyFeedbacks({ page, limit: PAGE_SIZE });

  const reviews = query.data?.items ?? [];
  const meta = query.data?.meta;
  const totalPages = Math.max(1, meta?.totalPages ?? 1);
  const average = profile.data?.averageRating ?? null;
  const totalReviews = profile.data?.totalReviews;

  return (
    <div className="flex flex-col gap-5">
      <header className="border-b border-border pb-5">
        <h1 className="text-xl font-semibold text-foreground">Reviews</h1>
        <p className="mt-2 max-w-[68ch] text-sm text-muted-foreground">
          Feedback customers left after paying for their jobs.
        </p>
      </header>

      {profile.isError ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-md border border-signal-danger/30 bg-signal-danger-surface p-3 text-sm text-signal-danger"
        >
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>
            Can&apos;t load your rating summary.{" "}
            {getApiErrorMessage(profile.error)}
          </span>
        </p>
      ) : (
        <section
          aria-label="Rating summary"
          className="rounded-lg border border-border bg-surface"
        >
          {profile.isPending ? (
            <output
              aria-busy="true"
              className="grid grid-cols-2 divide-x divide-border"
            >
              <span className="sr-only">Loading rating summary</span>
              <div className="p-4 sm:p-5">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="mt-3 h-8 w-32" />
              </div>
              <div className="p-4 sm:p-5">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="mt-3 h-8 w-20" />
              </div>
            </output>
          ) : (
            <dl className="grid grid-cols-2 divide-x divide-border">
              <div className="p-4 sm:p-5">
                <dt className="text-xs font-medium text-muted-foreground">
                  Average rating
                </dt>
                <dd className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-mono text-2xl font-semibold tabular-nums text-foreground">
                    {average === null ? "—" : formatRating(average)}
                  </span>
                  <RatingStars rating={average} />
                  <span className="text-sm text-muted-foreground">
                    {average === null ? "No ratings yet" : "out of 5"}
                  </span>
                </dd>
              </div>
              <div className="p-4 sm:p-5">
                <dt className="text-xs font-medium text-muted-foreground">
                  Total reviews
                </dt>
                <dd className="mt-2 font-mono text-2xl font-semibold tabular-nums text-foreground">
                  {totalReviews ?? meta?.total ?? "—"}
                </dd>
              </div>
            </dl>
          )}
        </section>
      )}

      {query.isPending ? (
        <output aria-busy="true" className="block space-y-3">
          <span className="sr-only">Loading reviews</span>
          {[0, 1, 2].map((row) => (
            <Skeleton key={row} className="h-28 w-full rounded-lg" />
          ))}
        </output>
      ) : query.isError ? (
        <ErrorPanel
          title="Can't load your reviews."
          message={getApiErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
          isRetrying={query.isFetching}
        />
      ) : reviews.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-surface p-8 text-center">
          <MessageSquareText
            aria-hidden="true"
            className="mx-auto size-6 text-muted-foreground"
          />
          <p className="mt-3 font-medium text-foreground">No reviews yet.</p>
          <p className="mx-auto mt-1 max-w-[56ch] text-sm text-muted-foreground">
            Reviews appear here after a customer pays for a completed job and
            rates your work.
          </p>
        </div>
      ) : (
        <>
          {query.isFetching ? (
            <p aria-live="polite" className="text-sm text-muted-foreground">
              Updating reviews…
            </p>
          ) : null}

          <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
            {reviews.map((review) => (
              <li key={review.id} className="p-4 sm:p-5">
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
                  <p className="mt-3 max-w-[68ch] whitespace-pre-wrap text-sm leading-6 text-foreground">
                    {review.comment}
                  </p>
                ) : (
                  <p className="mt-3 text-sm text-muted-foreground">
                    No written comment.
                  </p>
                )}

                <p className="mt-2 font-mono text-xs tabular-nums text-muted-foreground">
                  {formatDate(review.createdAt)}
                </p>
              </li>
            ))}
          </ul>

          <nav
            aria-label="Review pages"
            className="flex flex-wrap items-center justify-between gap-3"
          >
            <p className="text-sm text-muted-foreground">
              Page {page} of {totalPages}
              {meta
                ? ` · ${meta.total} ${meta.total === 1 ? "review" : "reviews"}`
                : ""}
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || query.isFetching}
                className="min-h-11"
              >
                <ChevronLeft aria-hidden="true" />
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={page >= totalPages || query.isFetching}
                className="min-h-11"
              >
                Next
                <ChevronRight aria-hidden="true" />
              </Button>
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
