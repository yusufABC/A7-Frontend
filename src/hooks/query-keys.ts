/**
 * Query key factory. Shape follows docs/plan/00-overview.md:
 * `["module", "list", params]` and `["module", "detail", id]`.
 */
export const queryKeys = {
  auth: {
    me: () => ["auth", "me"] as const,
  },
  users: {
    all: () => ["users"] as const,
    me: () => ["users", "me"] as const,
    lists: () => ["users", "list"] as const,
    list: (params: Record<string, unknown> = {}) =>
      ["users", "list", params] as const,
    detail: (id: string) => ["users", "detail", id] as const,
  },
  services: {
    root: () => ["services"] as const,
    all: () => ["services", "list"] as const,
    list: (params: Record<string, unknown> = {}) =>
      ["services", "list", params] as const,
    adminAll: () => ["services", "admin"] as const,
    adminList: (params: Record<string, unknown> = {}) =>
      ["services", "admin", params] as const,
    detail: (id: string) => ["services", "detail", id] as const,
  },
  serviceRequests: {
    lists: () => ["service-requests", "list"] as const,
    list: (params: Record<string, unknown> = {}) =>
      ["service-requests", "list", params] as const,
    detail: (id: string) => ["service-requests", "detail", id] as const,
  },
  technicians: {
    all: () => ["technicians"] as const,
    public: (id: string) => ["technicians", "public", id] as const,
    myProfile: () => ["technicians", "me", "profile"] as const,
    myStats: () => ["technicians", "me", "stats"] as const,
    list: (params: Record<string, unknown> = {}) =>
      ["technicians", "list", params] as const,
  },
  technicianApplications: {
    me: ["technician-applications", "me"] as const,
    list: (params: Record<string, unknown> = {}) =>
      ["technician-applications", "list", params] as const,
  },
  feedbacks: {
    all: () => ["feedbacks"] as const,
    technician: (id: string, params: Record<string, unknown> = {}) =>
      ["feedbacks", "technician", id, params] as const,
    me: (params: Record<string, unknown> = {}) =>
      ["feedbacks", "me", params] as const,
  },
  estimates: {
    lists: () => ["estimates", "list"] as const,
    list: (params: Record<string, unknown> = {}) =>
      ["estimates", "list", params] as const,
    workOrder: (id: string) => ["estimates", "work-order", id] as const,
  },
  invoices: {
    all: () => ["invoices"] as const,
    lists: () => ["invoices", "list"] as const,
    list: (params: Record<string, unknown> = {}) =>
      ["invoices", "list", params] as const,
    detail: (workOrderId: string) =>
      ["invoices", "detail", workOrderId] as const,
    payments: (invoiceId: string) =>
      ["invoices", "payments", invoiceId] as const,
  },
  notifications: {
    all: () => ["notifications"] as const,
    lists: () => ["notifications", "list"] as const,
    list: (params: Record<string, unknown> = {}) =>
      ["notifications", "list", params] as const,
    unread: () => ["notifications", "unread"] as const,
  },
  // Owned by F05/F14; declared here so F04 can invalidate them precisely.
  workOrders: {
    all: () => ["work-orders"] as const,
    lists: () => ["work-orders", "list"] as const,
    list: (params: Record<string, unknown> = {}) =>
      ["work-orders", "list", params] as const,
    detail: (id: string) => ["work-orders", "detail", id] as const,
  },
  assignments: {
    lists: () => ["assignments", "list"] as const,
    list: (params: Record<string, unknown> = {}) =>
      ["assignments", "list", params] as const,
    detail: (id: string) => ["assignments", "detail", id] as const,
  },
  availableTechnicians: (workOrderId: string) =>
    ["technicians", "available", workOrderId] as const,
  appointments: {
    detail: (id: string) => ["appointments", "detail", id] as const,
  },
  analytics: {
    all: () => ["analytics"] as const,
    summary: () => ["analytics", "summary"] as const,
    workOrders: () => ["analytics", "work-orders"] as const,
    revenue: () => ["analytics", "revenue"] as const,
    technicianPerformance: () =>
      ["analytics", "technician-performance"] as const,
  },
  auditLogs: {
    all: () => ["audit-logs"] as const,
    lists: () => ["audit-logs", "list"] as const,
    list: (params: Record<string, unknown> = {}) =>
      ["audit-logs", "list", params] as const,
  },
};
