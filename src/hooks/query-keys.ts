/**
 * Query key factory. Shape follows docs/plan/00-overview.md:
 * `["module", "list", params]` and `["module", "detail", id]`.
 */
export const queryKeys = {
  auth: {
    me: () => ["auth", "me"] as const,
  },
  services: {
    all: () => ["services", "list"] as const,
    list: (params: Record<string, unknown> = {}) =>
      ["services", "list", params] as const,
    detail: (id: string) => ["services", "detail", id] as const,
  },
  serviceRequests: {
    lists: () => ["service-requests", "list"] as const,
    list: (params: Record<string, unknown> = {}) =>
      ["service-requests", "list", params] as const,
    detail: (id: string) => ["service-requests", "detail", id] as const,
  },
  technicians: {
    public: (id: string) => ["technicians", "public", id] as const,
    feedbacks: (id: string, params: Record<string, unknown> = {}) =>
      ["technicians", "feedbacks", id, params] as const,
  },
  // Owned by F05/F14; declared here so F04 can invalidate them precisely.
  workOrders: {
    all: () => ["work-orders"] as const,
  },
  analytics: {
    summary: () => ["analytics", "summary"] as const,
  },
};
