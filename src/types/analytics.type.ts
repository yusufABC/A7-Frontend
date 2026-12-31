import type { WorkOrderStatus } from "./work-order.type";

/** `GET /analytics/summary` returns a role-specific shape. */
export interface CustomerAnalyticsSummary {
  requests: number;
  activeWorkOrders: number;
  unpaidInvoices: number;
}

export interface TechnicianAnalyticsSummary {
  completedJobs: number;
  totalJobs: number;
  averageRating: number;
  totalReviews: number;
}

export interface ManagerAnalyticsSummary {
  totalWorkOrders: number;
  pendingRequests: number;
  awaitingAssignment: number;
  inProgress: number;
}

export interface AdminAnalyticsSummary {
  totalUsers: number;
  totalWorkOrders: number;
  totalPaidInvoices: number;
  pendingApplications: number;
}

export type AnalyticsSummary =
  | CustomerAnalyticsSummary
  | TechnicianAnalyticsSummary
  | ManagerAnalyticsSummary
  | AdminAnalyticsSummary;

/** `GET /analytics/work-orders` — managers and admins. */
export interface WorkOrderAnalytics {
  statusCounts: Record<WorkOrderStatus, number>;
  total: number;
}

/** `GET /analytics/revenue` — admin only. Values may be decimal strings. */
export interface RevenueAnalytics {
  totalRevenue: number | string;
  monthlyRevenue: Record<string, number | string>;
  invoiceCount: number;
}

/** One row from `GET /analytics/technician-performance` — admin only. */
export interface TechnicianPerformance {
  technicianId: string;
  professionalTitle: string;
  name: string | null;
  email: string | null;
  completedJobs: number;
  averageRating: number;
  totalReviews: number;
}
