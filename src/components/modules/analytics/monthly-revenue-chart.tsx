import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney, toNumber } from "@/lib/format";
import type { RevenueAnalytics } from "@/types";

const monthFormatter = new Intl.DateTimeFormat("en-BD", {
  month: "short",
  year: "numeric",
});

const LOADING_ROWS = ["a", "b", "c", "d"] as const;

function formatMonth(monthKey: string): string {
  const date = new Date(`${monthKey}-01T00:00:00`);
  return Number.isNaN(date.getTime()) ? monthKey : monthFormatter.format(date);
}

/**
 * Paid revenue per month as horizontal bars. Values may arrive as numbers or
 * decimal strings, so each is normalized with `Number(...)` before scaling.
 */
export function MonthlyRevenueChart({
  data,
  isLoading,
}: {
  data: RevenueAnalytics | undefined;
  isLoading: boolean;
}) {
  const months = Object.entries(data?.monthlyRevenue ?? {})
    .map(([month, value]) => ({ month, value: toNumber(value) }))
    .sort((a, b) => a.month.localeCompare(b.month));
  const max = months.reduce(
    (highest, item) => Math.max(highest, item.value),
    0,
  );
  const totalRevenue = toNumber(data?.totalRevenue);
  const invoiceCount = data?.invoiceCount ?? 0;

  return (
    <section
      aria-labelledby="monthly-revenue-heading"
      className="rounded-lg border border-border bg-surface p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div>
          <h2
            id="monthly-revenue-heading"
            className="text-sm font-semibold text-foreground"
          >
            Monthly revenue
          </h2>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Paid invoices grouped by payment month.
          </p>
        </div>
        {!isLoading ? (
          <dl className="flex flex-wrap gap-x-6 gap-y-2">
            <div>
              <dt className="text-xs text-muted-foreground">Total revenue</dt>
              <dd className="mt-1 font-mono text-lg leading-none tabular-nums text-foreground">
                {formatMoney(totalRevenue)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Paid invoices</dt>
              <dd className="mt-1 font-mono text-lg leading-none tabular-nums text-foreground">
                {invoiceCount.toLocaleString("en-BD")}
              </dd>
            </div>
          </dl>
        ) : null}
      </div>

      {isLoading ? (
        <output
          aria-label="Loading monthly revenue"
          className="mt-5 block space-y-4"
        >
          {LOADING_ROWS.map((row) => (
            <div key={row}>
              <div className="flex items-center justify-between gap-3">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-3.5 w-24" />
              </div>
              <Skeleton className="mt-2 h-2 w-full rounded-full" />
            </div>
          ))}
        </output>
      ) : months.length === 0 ? (
        <div className="mt-4 rounded-md border border-dashed border-border-strong px-4 py-8 text-center">
          <p className="text-sm font-medium text-foreground">No data yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Revenue appears here after the first invoice is paid.
          </p>
        </div>
      ) : (
        <ul className="mt-5 space-y-3.5">
          {months.map((item) => {
            const width = max > 0 ? Math.max((item.value / max) * 100, 2) : 0;
            return (
              <li key={item.month}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm text-muted-foreground">
                    {formatMonth(item.month)}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-foreground">
                    {formatMoney(item.value)}
                  </span>
                </div>
                <div
                  aria-hidden="true"
                  className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-surface-muted"
                >
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: item.value > 0 ? `${width}%` : "0%" }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
