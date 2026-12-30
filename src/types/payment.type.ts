export type PaymentStatus = "UNPAID" | "PAID" | "FAILED" | "CANCELLED";

export interface Payment {
  id: string;
  invoiceId: string;
  status: PaymentStatus;
  amount: string;
  currency: string;
  paymentGateway: string;
  bkashPaymentId: string | null;
  bkashTrxId: string | null;
  payerReference: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BkashCheckoutResponse {
  paymentId: string;
  paymentUrl: string;
}
