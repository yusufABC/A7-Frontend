"use client";

import { cn } from "cn";
import { CircleAlert } from "lucide-react";
import Link from "next/link";
import { Breadcrumb } from "@/components/modules/public/breadcrumb";
import { ErrorPanel } from "@/components/modules/public/error-panel";
import { RatingStars } from "@/components/modules/public/rating-stars";
import { ReviewList } from "@/components/modules/public/review-list";
import { UserAvatar } from "@/components/modules/public/user-avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePublicTechnician } from "@/hooks/technician";
import { getApiErrorMessage, getApiStatusCode } from "@/lib/apiError";

const DAYS = [
  { key: "sun", label: "Sun" },
  { key: "mon", label: "Mon" },
  { key: "tue", label: "Tue" },
  { key: "wed", label: "Wed" },
  { key: "thu", label: "Thu" },
  { key: "fri", label: "Fri" },
  { key: "sat", label: "Sat" },
] as const;

function ChipList({
  items,
  emptyLabel,
}: {
  items: string[];
  emptyLabel: string;
}) {
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">{emptyLabel}</p>;
  }

  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li key={item}>
          <Badge variant="outline">{item}</Badge>
        </li>
      ))}
    </ul>
  );
}

/**
 * Public technician profile: identity and rating first, then what they do and
 * where, reviews in the main column, availability in the side column. The
 * public endpoint does not return availability yet, so that panel says so
 * instead of inventing a schedule.
 */
export function TechnicianProfile({ technicianId }: { technicianId: string }) {
  const {
    data: profile,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = usePublicTechnician(technicianId);

  const notFound = isError && getApiStatusCode(error) === 404;

  const skills = profile && Array.isArray(profile.skills) ? profile.skills : [];
  const serviceAreas =
    profile && Array.isArray(profile.serviceAreas) ? profile.serviceAreas : [];
  const workingDays = profile?.workingDays ?? null;
  const days = workingDays
    ? DAYS.map((day) => ({ ...day, working: workingDays[day.key] === true }))
    : [];
  const hasAvailability = days.length > 0 || Boolean(profile?.preferredHours);

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <Breadcrumb
        items={[
          { label: "Services", href: "/services" },
          { label: profile?.name ?? "Technician profile" },
        ]}
      />

      {isPending ? (
        <div aria-hidden="true" className="mt-5">
          <div className="flex items-center gap-4 border-b border-border pb-6">
            <Skeleton className="size-16 rounded-full" />
            <div className="flex flex-col gap-2">
              <Skeleton className="h-7 w-48" />
              <Skeleton className="h-4 w-40" />
            </div>
          </div>
          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="space-y-3">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-5/6" />
            </div>
            <Skeleton className="h-56 w-full rounded-lg" />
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
            This profile isn&apos;t available.
          </p>
          <p className="mt-2 max-w-[60ch] text-sm text-muted-foreground">
            The technician may no longer be active. Browse the catalog to find
            another match.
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
            title="Can't load this profile."
            message={getApiErrorMessage(error)}
            onRetry={() => void refetch()}
            isRetrying={isFetching}
          />
        </div>
      ) : null}

      {profile ? (
        <>
          <header className="mt-4 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-start sm:gap-5">
            <UserAvatar
              name={profile.name}
              imageUrl={profile.imageUrl}
              size="lg"
            />
            <div className="min-w-0">
              <h1 className="text-2xl text-foreground sm:text-3xl">
                {profile.name}
              </h1>
              <p className="mt-1 text-md text-muted-foreground">
                {profile.professionalTitle}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="flex items-center gap-2">
                  <RatingStars rating={profile.averageRating} />
                  <span className="font-mono text-sm tabular-nums text-foreground">
                    {profile.averageRating === null
                      ? "No rating"
                      : profile.averageRating.toFixed(1)}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    ({profile.totalReviews}{" "}
                    {profile.totalReviews === 1 ? "review" : "reviews"})
                  </span>
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  {profile.yearsOfExperience}{" "}
                  {profile.yearsOfExperience === 1 ? "year" : "years"} of
                  experience
                </span>
              </div>
            </div>
          </header>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
            <div className="flex flex-col gap-8">
              <section aria-labelledby="about-heading">
                <h2 id="about-heading" className="text-lg text-foreground">
                  About
                </h2>
                <p className="mt-3 max-w-[68ch] text-md text-muted-foreground">
                  {profile.bio ?? "This technician hasn't added a bio yet."}
                </p>
              </section>

              <section aria-labelledby="skills-heading">
                <h2 id="skills-heading" className="text-lg text-foreground">
                  Skills
                </h2>
                <div className="mt-3">
                  <ChipList items={skills} emptyLabel="No skills listed yet." />
                </div>
              </section>

              <section aria-labelledby="areas-heading">
                <h2 id="areas-heading" className="text-lg text-foreground">
                  Service areas
                </h2>
                <div className="mt-3">
                  <ChipList
                    items={serviceAreas}
                    emptyLabel="No service areas listed yet."
                  />
                </div>
              </section>

              <ReviewList
                technicianId={profile.id}
                totalReviews={profile.totalReviews}
              />
            </div>

            <aside className="lg:sticky lg:top-20">
              <section
                aria-labelledby="availability-heading"
                className="rounded-lg border border-border bg-surface p-5"
              >
                <h2
                  id="availability-heading"
                  className="text-sm font-semibold text-foreground"
                >
                  Availability
                </h2>

                {hasAvailability ? (
                  <>
                    <dl className="mt-3 flex flex-col gap-3">
                      {days.length > 0 ? (
                        <div>
                          <dt className="text-xs font-medium text-muted-foreground">
                            Working days
                          </dt>
                          <dd className="mt-1.5 flex flex-wrap gap-1.5">
                            {days.map((day) => (
                              <span
                                key={day.key}
                                className={cn(
                                  "inline-flex h-7 min-w-9 items-center justify-center rounded-sm border px-1.5 font-mono text-xs",
                                  day.working
                                    ? "border-secondary bg-secondary text-secondary-foreground"
                                    : "border-border text-muted-foreground line-through",
                                )}
                              >
                                {day.label}
                                <span className="sr-only">
                                  {day.working ? ", working" : ", off"}
                                </span>
                              </span>
                            ))}
                          </dd>
                        </div>
                      ) : null}

                      {profile.preferredHours ? (
                        <div>
                          <dt className="text-xs font-medium text-muted-foreground">
                            Preferred hours
                          </dt>
                          <dd className="mt-1 font-mono text-sm tabular-nums text-foreground">
                            {profile.preferredHours}
                          </dd>
                        </div>
                      ) : null}
                    </dl>
                    <p className="mt-3 text-xs text-muted-foreground">
                      Visit times are confirmed with the technician after
                      assignment.
                    </p>
                  </>
                ) : (
                  <p className="mt-2 text-sm text-muted-foreground">
                    Availability isn&apos;t published yet.
                  </p>
                )}
              </section>

              <Link
                href="/services"
                className="mt-4 inline-flex text-sm font-medium text-foreground underline-offset-4 hover:underline"
              >
                Browse services
              </Link>
            </aside>
          </div>
        </>
      ) : null}
    </div>
  );
}
