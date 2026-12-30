import type { ApiMeta } from "./api.type";
import type { Payment } from "./payment.type";

export type InvoiceStatus = "UNPAID" | "PAID";
export type InvoiceSortField = "issuedAt" | "totalAmount" | "createdAt";
export type InvoiceSortOrder = "asc" | "desc";

export interface InvoiceItem {
  id: string;
  name: string;
  quantity: string;
  unitPrice: string;
  lineTotal: string;
  customerProvided: boolean;
}

export interface WorkOrderInvoice {
  id: string;
  workOrderId: string;
  status: InvoiceStatus;
  totalAmount: string;
  issuedAt: string;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
  items: InvoiceItem[];
  payments?: Payment[];
}

export interface InvoiceCustomerSummary {
  id: string;
  name: string;
  email: string;
}

export interface InvoiceWorkOrderSummary {
  id: string;
  serviceRequest: {
    id: string;
    serviceNameSnapshot: string;
    customer: InvoiceCustomerSummary;
  };
}

/** Row returned by `GET /invoices` for managers and admins. */
export interface InvoiceListItem extends WorkOrderInvoice {
  payments: Payment[];
  workOrder: InvoiceWorkOrderSummary;
}

export interface InvoiceListParams {
  page?: number;
  limit?: number;
  sortBy?: InvoiceSortField;
  sortOrder?: InvoiceSortOrder;
}

export interface InvoiceListResult {
  items: InvoiceListItem[];
  meta?: ApiMeta;
}

/** Invoice composed for the customer list from their completed work orders. */
export interface CustomerInvoiceListItem extends WorkOrderInvoice {
  serviceName: string;
}
