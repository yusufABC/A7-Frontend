import { ChevronDown } from "lucide-react";
import { estimateStatusLabel } from "@/components/modules/estimates/estimate-status-badge";
import {
  formatDateTime,
  formatMoney,
  formatQuantity,
  toNumber,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import type { WorkOrderEstimate } from "@/types/estimate.type";

function itemKey(name: string): string {
  return name.trim().toLowerCase();
}

function describeDelta(
  current: WorkOrderEstimate,
  previous: WorkOrderEstimate,
): string {
  const currentNames = new Set(current.items.map((item) => itemKey(item.name)));
  const previousNames = new Set(
    previous.items.map((item) => itemKey(item.name)),
  );
  const added = current.items.filter(
    (item) => !previousNames.has(itemKey(item.name)),
  ).length;
  const removed = previous.items.filter(
    (item) => !currentNames.has(itemKey(item.name)),
  ).length;

  const parts: string[] = [];
  if (added > 0) parts.push(`+${added} ${added === 1 ? "item" : "items"}`);
  if (removed > 0)
    parts.push(`-${removed} ${removed === 1 ? "item" : "items"}`);
  if (parts.length === 0) parts.push("Items unchanged");

  const difference =
    toNumber(current.totalAmount) - toNumber(previous.totalAmount);
  if (difference === 0) {
    parts.push("no total change");
  } else if (difference > 0) {
    parts.push(`+${formatMoney(difference)}`);
  } else {
    parts.push(`-${formatMoney(Math.abs(difference))}`);
  }

  return `${parts.join(" · ")} from v${previous.versionNumber}`;
}

function VersionItems({ estimate }: { estimate: WorkOrderEstimate }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[360px] text-left text-sm">
        <thead className="text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="pb-2 pr-3 font-medium">
              Item
            </th>
            <th scope="col" className="pb-2 px-3 text-right font-medium">
              Qty
            </th>
            <th scope="col" className="pb-2 px-3 text-right font-medium">
              Amount
            </th>
            <th scope="col" className="pb-2 pl-3 text-right font-medium">
              Billed
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {estimate.items.map((item) => (
            <tr key={item.id}>
              <td className="py-2 pr-3 text-foreground">
                <span>{item.name}</span>
                {item.customerProvided ? (
                  <span className="ml-2 text-xs text-muted-foreground">
                    Customer provided
                  </span>
                ) : null}
              </td>
              <td className="px-3 py-2 text-right font-mono tabular-nums text-foreground">
                {formatQuantity(item.quantity)}
              </td>
              <td className="px-3 py-2 text-right font-mono tabular-nums text-foreground">
                {formatMoney(item.unitPrice)}
              </td>
              <td className="pl-3 py-2 text-right font-mono tabular-nums text-foreground">
                {item.customerProvided
                  ? "Not billed"
                  : formatMoney(item.unitPrice)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function EstimateVersionHistory({
  estimates,
}: {
  estimates: WorkOrderEstimate[];
}) {
  if (!estimates.length) return null;

  return (
    <section
      aria-labelledby="estimate-history-heading"
      className="rounded-lg border border-border bg-surface"
    >
      <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border px-4 py-3">
        <div>
          <h3
            id="estimate-history-heading"
            className="text-sm font-semibold text-foreground"
          >
            Version history
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Older versions stay here. Open one to read its items.
          </p>
        </div>
        <p className="font-mono text-xs tabular-nums text-muted-foreground">
          {estimates.length} {estimates.length === 1 ? "version" : "versions"}
        </p>
      </header>

      <ol className="px-3 py-4 sm:px-4">
        {estimates.map((estimate, index) => {
          const isCurrent = index === 0;
          const newer = estimates[index - 1];
          const older = estimates[index + 1];
          const label = isCurrent
            ? "Current"
            : estimate.status === "SUPERSEDED" && newer
              ? `Replaced by v${newer.versionNumber}`
              : estimateStatusLabel[estimate.status];

          return (
            <li key={estimate.id} className="relative pl-6 pb-3 last:pb-0">
              {index < estimates.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="absolute top-4 bottom-0 left-[3px] w-px bg-border"
                />
              ) : null}
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-4 left-0 size-1.5 rounded-full",
                  isCurrent ? "bg-primary" : "bg-muted-foreground/40",
                )}
              />

              <details className="group/version rounded-md open:border open:border-border open:bg-surface-muted/40">
                <summary className="flex min-h-11 cursor-pointer list-none items-start gap-3 rounded-md px-2 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <span
                        className={cn(
                          "font-mono text-xs tabular-nums",
                          isCurrent
                            ? "text-foreground"
                            : "text-muted-foreground",
                        )}
                      >
                        v{estimate.versionNumber}
                      </span>
                      <span
                        className={cn(
                          "text-sm",
                          isCurrent
                            ? "font-semibold text-foreground"
                            : "text-foreground",
                        )}
                      >
                        {label}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatDateTime(estimate.createdAt)}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                      {older
                        ? describeDelta(estimate, older)
                        : `First version · ${estimate.items.length} ${
                            estimate.items.length === 1 ? "item" : "items"
                          }`}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2 pt-0.5">
                    <span className="font-mono text-sm tabular-nums text-foreground">
                      {formatMoney(estimate.totalAmount)}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className="size-4 text-muted-foreground transition-transform group-open/version:rotate-180"
                    />
                  </span>
                </summary>
                <div className="px-2 pb-3">
                  <VersionItems estimate={estimate} />
                </div>
              </details>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
