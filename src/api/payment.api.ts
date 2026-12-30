import apiClient from "@/lib/apiClient";
import type { ApiResponse, BkashCheckoutResponse, Payment } from "@/types";

/** `POST /invoices/:id/checkout` — returns the bKash gateway redirect URL. */
export async function createBkashCheckout(
  invoiceId: string,
): Promise<BkashCheckoutResponse> {
  const response = await apiClient<ApiResponse<BkashCheckoutResponse>>(
    `/invoices/${invoiceId}/checkout`,
    { method: "POST" },
  );
  return response.data;
}

/**
 * `GET /invoices/:id/payments` — newest-first payment attempts. Allowed for the
 * owning customer, manager, and admin (the assigned technician is not included
 * by the backend and uses the invoice summary instead).
 */
export async function getInvoicePayments(
  invoiceId: string,
): Promise<Payment[]> {
  const response = await apiClient<ApiResponse<Payment[]>>(
    `/invoices/${invoiceId}/payments`,
    { method: "GET" },
  );
  return response.data;
}
