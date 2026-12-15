import { CustomerDecision } from "@/components/modules/estimates/customer-decision";
import { EstimateStatusBadge } from "@/components/modules/estimates/estimate-status-badge";
import {
  formatDate,
  formatDateTime,
  formatMoney,
  formatQuantity,
  toNumber,
} from "@/lib/format";
import type { WorkOrderEstimate } from "@/types/estimate.type";
import type { Role } from "@/types/user.type";

export function EstimateCard({
  estimate,
  workOrderId,
  role,
  actionable = false,
  hasPreviousVersions = false,
}: {
  estimate: WorkOrderEstimate;
  workOrderId: string;
  role: Role | undefined;
  actionable?: boolean;
  hasPreviousVersions?: boolean;
}) {
  const notBilledTotal =
    Math.round(
      estimate.items.reduce(
        (sum, item) =>
          item.customerProvided ? sum + toNumber(item.unitPrice) : sum,
        0,
      ) * 100,
    ) / 100;

  return (
    <article
      className={`rounded-lg border ${actionable ? "border-primary/70 bg-surface" : "border-border bg-surface"} p-4 sm:p-5`}
    >
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-mono text-xs tabular-nums text-muted-foreground">
            Version {estimate.versionNumber}
          </p>
          <h3 className="mt-1 text-md font-semibold text-foreground">
            Estimate summary
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Sent {formatDateTime(estimate.createdAt)}
            {estimate.validUntil
              ? ` · Valid until ${formatDate(estimate.validUntil)}`
              : ""}
          </p>
        </div>
        <EstimateStatusBadge status={estimate.status} />
      </header>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[400px] text-left text-sm">
          <thead className="border-b border-border text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="pb-2 pr-3 font-medium">
                Item
              </th>
              <th scope="col" className="pb-2 px-3 font-medium">
                Type
              </th>
              <th scope="col" className="pb-2 px-3 text-right font-medium">
                Qty
              </th>
              <th scope="col" className="pb-2 pl-3 text-right font-medium">
                Amount
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {estimate.items.map((item) => (
              <tr key={item.id}>
                <td className="py-3 pr-3 text-foreground">
                  <span>{item.name}</span>
                  {item.customerProvided ? (
                    <span className="ml-2 text-xs text-muted-foreground">
                      Customer provided
                    </span>
                  ) : null}
                </td>
                <td className="px-3 py-3 text-muted-foreground">
                  {item.type === "LABOR" ? "Labor" : "Material"}
                </td>
                <td className="px-3 py-3 text-right font-mono tabular-nums text-foreground">
                  {formatQuantity(item.quantity)}
                </td>
                <td className="py-3 pl-3 text-right font-mono tabular-nums text-foreground">
                  {formatMoney(item.unitPrice)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 border-t border-border pt-3">
        {notBilledTotal > 0 ? (
          <p className="mb-2 flex flex-wrap items-baseline justify-between gap-2 text-xs text-muted-foreground">
            <span>Customer provided, not billed</span>
            <span className="font-mono tabular-nums">
              {formatMoney(notBilledTotal)}
            </span>
          </p>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-foreground">
            Estimate total
          </span>
          <span className="font-mono text-base font-semibold tabular-nums text-foreground">
            {formatMoney(estimate.totalAmount)}
          </span>
        </div>
      </div>

      {actionable && role === "CUSTOMER" ? (
        <CustomerDecision
          estimate={estimate}
          workOrderId={workOrderId}
          hasPreviousVersions={hasPreviousVersions}
        />
      ) : null}
    </article>
  );
}
