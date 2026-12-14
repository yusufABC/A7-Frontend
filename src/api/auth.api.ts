import apiClient from "@/lib/apiClient";
import type { ApiResponse, User } from "@/types";

/** `GET /auth/me` — reads the httpOnly access-token cookie. */
export async function getMe(): Promise<User> {
  const response = await apiClient<ApiResponse<User>>("/auth/me", {
    method: "GET",
  });

  return response.data;
}
