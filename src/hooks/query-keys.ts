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
  technicians: {
    public: (id: string) => ["technicians", "public", id] as const,
    feedbacks: (id: string, params: Record<string, unknown> = {}) =>
      ["technicians", "feedbacks", id, params] as const,
  },
};
