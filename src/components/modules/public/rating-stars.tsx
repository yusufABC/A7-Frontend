import { cn } from "cn";
import { Star } from "lucide-react";

const STAR_COUNT = 5;
const STARS = [1, 2, 3, 4, 5] as const;

/**
 * Five-star rating with an accessible numeric label. Empty stars stay visible
 * so the scale reads as five even when the rating is low.
 */
export function RatingStars({
  rating,
  className,
}: {
  rating: number | null;
  className?: string;
}) {
  const value = rating ?? 0;
  const filled = Math.round(Math.min(STAR_COUNT, Math.max(0, value)));

  return (
    <span
      role="img"
      aria-label={
        rating === null ? "No rating yet" : `${value.toFixed(1)} out of 5`
      }
      className={cn("inline-flex items-center gap-0.5", className)}
    >
      {STARS.map((star) => (
        <Star
          key={star}
          aria-hidden="true"
          className={cn(
            "size-4",
            star <= filled
              ? "fill-primary text-primary"
              : "fill-transparent text-border-strong",
          )}
        />
      ))}
    </span>
  );
}
