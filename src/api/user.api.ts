import apiClient from "@/lib/apiClient";
import type {
  ApiResponse,
  UpdateAddressPayload,
  UpdateProfilePayload,
  UpdateUserRolePayload,
  User,
  UserListParams,
} from "@/types";

/** `GET /users/me` — own account record. */
export async function getMyUser(): Promise<User> {
  const response = await apiClient<ApiResponse<User>>("/users/me", {
    method: "GET",
  });

  return response.data;
}

/** `PATCH /users/me` — update own name and phone. */
export async function updateMyProfile(
  payload: UpdateProfilePayload,
): Promise<User> {
  const response = await apiClient<ApiResponse<User>>("/users/me", {
    method: "PATCH",
    body: payload,
  });

  return response.data;
}

/** `PATCH /users/me/address` — update own service address. */
export async function updateMyAddress(
  payload: UpdateAddressPayload,
): Promise<User> {
  const response = await apiClient<ApiResponse<User>>("/users/me/address", {
    method: "PATCH",
    body: payload,
  });

  return response.data;
}

/** `POST /users/me/profile-image` — multipart upload, field `profileImage`. */
export async function uploadMyProfileImage(file: File): Promise<User> {
  const formData = new FormData();
  formData.append("profileImage", file);

  const response = await apiClient<ApiResponse<User>>(
    "/users/me/profile-image",
    { method: "POST", body: formData },
  );

  return response.data;
}

/** `GET /users` — admin paginated user list. */
export async function getUsers(
  params: UserListParams = {},
): Promise<ApiResponse<User[]>> {
  return apiClient<ApiResponse<User[]>>("/users", {
    method: "GET",
    query: params,
  });
}

/** `GET /users/:id` — admin user detail. */
export async function getUserById(id: string): Promise<User> {
  const response = await apiClient<ApiResponse<User>>(`/users/${id}`, {
    method: "GET",
  });

  return response.data;
}

/** `PATCH /users/:id/role` — admin role change. */
export async function updateUserRole(
  id: string,
  payload: UpdateUserRolePayload,
): Promise<User> {
  const response = await apiClient<ApiResponse<User>>(`/users/${id}/role`, {
    method: "PATCH",
    body: payload,
  });

  return response.data;
}

/** `PATCH /users/:id/suspend` — admin blocks sign-in. */
export async function suspendUser(id: string): Promise<User> {
  const response = await apiClient<ApiResponse<User>>(`/users/${id}/suspend`, {
    method: "PATCH",
  });

  return response.data;
}

/** `PATCH /users/:id/activate` — admin restores sign-in. */
export async function activateUser(id: string): Promise<User> {
  const response = await apiClient<ApiResponse<User>>(`/users/${id}/activate`, {
    method: "PATCH",
  });

  return response.data;
}

/** `DELETE /users/:id` — admin soft delete. */
export async function deleteUser(id: string): Promise<User> {
  const response = await apiClient<ApiResponse<User>>(`/users/${id}`, {
    method: "DELETE",
  });

  return response.data;
}
