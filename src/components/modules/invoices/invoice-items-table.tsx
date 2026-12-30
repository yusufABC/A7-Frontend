import { formatMoney, formatQuantity } from "@/lib/format";
import type { InvoiceItem } from "@/types";

export function InvoiceItemsTable({ items }: { items: InvoiceItem[] }) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No line items are recorded on this invoice.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-left text-sm">
        <caption className="sr-only">Invoice line items</caption>
        <thead className="border-b border-border text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="pb-2 pr-3 font-medium">
              Item
            </th>
            <th scope="col" className="px-3 pb-2 text-right font-medium">
              Quantity
            </th>
            <th scope="col" className="px-3 pb-2 text-right font-medium">
              Unit price
            </th>
            <th scope="col" className="pb-2 pl-3 text-right font-medium">
              Line total
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {items.map((item) => (
            <tr key={item.id}>
              <td className="py-3 pr-3 text-foreground">
                <span className="break-words">{item.name}</span>
                {item.customerProvided ? (
                  <span className="ml-2 inline-block text-xs text-muted-foreground">
                    Customer provided
                  </span>
                ) : null}
              </td>
              <td className="px-3 py-3 text-right font-mono tabular-nums text-foreground">
                {formatQuantity(item.quantity)}
              </td>
              <td className="px-3 py-3 text-right font-mono tabular-nums text-foreground">
                {formatMoney(item.unitPrice)}
              </td>
              <td className="py-3 pl-3 text-right font-mono font-medium tabular-nums text-foreground">
                {formatMoney(item.lineTotal)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
