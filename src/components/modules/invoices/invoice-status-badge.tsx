import type { VariantProps } from "class-variance-authority";
import { Badge, BadgeDot, type badgeVariants } from "@/components/ui/badge";
import type { InvoiceStatus, PaymentStatus } from "@/types";

type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  UNPAID: "Unpaid",
  PAID: "Paid",
};

const invoiceVariants: Record<InvoiceStatus, BadgeVariant> = {
  UNPAID: "neutral",
  PAID: "done",
};

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  return (
    <Badge variant={invoiceVariants[status]}>
      <BadgeDot />
      {INVOICE_STATUS_LABELS[status]}
    </Badge>
  );
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  UNPAID: "Initiated",
  PAID: "Paid",
  FAILED: "Failed",
  CANCELLED: "Cancelled",
};

const paymentVariants: Record<PaymentStatus, BadgeVariant> = {
  UNPAID: "neutral",
  PAID: "success",
  FAILED: "danger",
  CANCELLED: "neutral",
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <Badge variant={paymentVariants[status]}>
      <BadgeDot />
      {PAYMENT_STATUS_LABELS[status]}
    </Badge>
  );
}
