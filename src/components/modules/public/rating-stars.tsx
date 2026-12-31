import { cn } from "cn";
import { Star } from "lucide-react";

const STAR_COUNT = 5;
const STARS = [1, 2, 3, 4, 5] as const;

/**
 * Five-star rating with filled and half stars plus an accessible numeric
 * label. Empty stars stay visible so the scale reads as five even when the
 * rating is low.
 */
export function RatingStars({
  rating,
  className,
}: {
  rating: number | null;
  className?: string;
}) {
  const value =
    rating === null || !Number.isFinite(rating)
      ? null
      : Math.min(STAR_COUNT, Math.max(0, rating));

  return (
    <span
      role="img"
      aria-label={
        value === null ? "No rating yet" : `${value.toFixed(1)} out of 5`
      }
      className={cn("inline-flex items-center gap-0.5", className)}
    >
      {STARS.map((star) => {
        const raw =
          value === null ? 0 : Math.max(0, Math.min(1, value - (star - 1)));
        const fill = Math.round(raw * 2) / 2;

        return (
          <span key={star} className="relative inline-flex size-4 shrink-0">
            <Star
              aria-hidden="true"
              className="size-4 fill-transparent text-border-strong"
            />
            {fill > 0 ? (
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 overflow-hidden"
                style={{ width: `${fill * 100}%` }}
              >
                <Star className="size-4 fill-primary text-primary" />
              </span>
            ) : null}
          </span>
        );
      })}
    </span>
  );
}
