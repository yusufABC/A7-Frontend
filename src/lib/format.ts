const moneyFormatter = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 2,
});

const quantityFormatter = new Intl.NumberFormat("en-BD", {
  maximumFractionDigits: 3,
});

const ratingFormatter = new Intl.NumberFormat("en-BD", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat("en-BD", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-BD", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const relativeTimeFormatter = new Intl.RelativeTimeFormat("en", {
  numeric: "auto",
  style: "narrow",
});

/** Backend Decimal fields arrive as strings; accept both shapes. */
export function toNumber(value: number | string | null | undefined): number {
  if (value === null || value === undefined) return 0;
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function formatMoney(value: number | string | null | undefined): string {
  return moneyFormatter.format(toNumber(value));
}

/** Average rating rounded to 1–2 decimals for display. */
export function formatRating(
  value: number | string | null | undefined,
): string {
  if (value === null || value === undefined || value === "") return "—";
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? ratingFormatter.format(parsed) : "—";
}

/** Quantities are decimals too; drop trailing zeros for display. */
export function formatQuantity(
  value: number | string | null | undefined,
): string {
  return quantityFormatter.format(toNumber(value));
}

/**
 * Parse a user-typed decimal ("1400", "1,400", "1400.50").
 * Returns null for empty or non-numeric input so inputs can stay blank.
 */
export function parseAmount(value: string): number | null {
  const normalized = value.trim().replaceAll(",", "");
  if (!normalized) return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}

export function formatDateTime(
  value: string | Date | null | undefined,
): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateTimeFormatter.format(date);
}

/** Compact relative time for feeds: "2m ago", "yesterday", "3d ago". */
export function formatRelativeTime(
  value: string | Date | null | undefined,
  now: Date = new Date(),
): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  const diffSeconds = Math.round((date.getTime() - now.getTime()) / 1000);
  const absSeconds = Math.abs(diffSeconds);
  const daySeconds = 24 * 60 * 60;

  if (absSeconds < 45) return relativeTimeFormatter.format(0, "second");
  if (absSeconds < 60 * 60) {
    return relativeTimeFormatter.format(Math.round(diffSeconds / 60), "minute");
  }
  if (absSeconds < daySeconds) {
    return relativeTimeFormatter.format(
      Math.round(diffSeconds / (60 * 60)),
      "hour",
    );
  }
  if (absSeconds < 7 * daySeconds) {
    return relativeTimeFormatter.format(
      Math.round(diffSeconds / daySeconds),
      "day",
    );
  }
  if (absSeconds < 30 * daySeconds) {
    return relativeTimeFormatter.format(
      Math.round(diffSeconds / (7 * daySeconds)),
      "week",
    );
  }
  if (absSeconds < 365 * daySeconds) {
    return relativeTimeFormatter.format(
      Math.round(diffSeconds / (30 * daySeconds)),
      "month",
    );
  }
  return relativeTimeFormatter.format(
    Math.round(diffSeconds / (365 * daySeconds)),
    "year",
  );
}

/** Minutes to a compact "1h 30m" label for table cells. */
export function formatDuration(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes < 0) return "—";
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest}m`;
  if (rest === 0) return `${hours}h`;
  return `${hours}h ${rest}m`;
}
