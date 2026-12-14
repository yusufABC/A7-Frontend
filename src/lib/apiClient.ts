import { ofetch } from "ofetch";

/**
 * Single API entry point. Never call `ofetch`/`fetch` from a component —
 * go through `src/api/*` and a React Query hook instead.
 */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000/api/v1";

export const apiClient = ofetch.create({
  baseURL: API_BASE_URL,
  credentials: "include",
  headers: { Accept: "application/json" },
});

export default apiClient;
