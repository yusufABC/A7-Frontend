"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  activateUser,
  deleteUser,
  getMyUser,
  getUserById,
  getUsers,
  suspendUser,
  updateMyAddress,
  updateMyProfile,
  updateUserRole,
  uploadMyProfileImage,
} from "@/api/user.api";
import { queryKeys } from "@/hooks/query-keys";
import { getApiStatusCode } from "@/lib/apiError";
import type {
  UpdateAddressPayload,
  UpdateProfilePayload,
  UpdateUserRolePayload,
  UserListParams,
} from "@/types";

function userQueryRetry(failureCount: number, error: Error) {
  const status = getApiStatusCode(error);
  if (status && status < 500) return false;
  return failureCount < 1;
}

/** `GET /users/me` — own profile, cached under `["users","me"]`. */
export function useProfileMe() {
  return useQuery({
    queryKey: queryKeys.users.me(),
    queryFn: getMyUser,
    staleTime: 30_000,
    retry: userQueryRetry,
  });
}

/**
 * Profile writes also refresh `["auth","me"]` so the topbar name and photo
 * update without a reload.
 */
function useInvalidateOwnProfile() {
  const queryClient = useQueryClient();

  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.users.me() });
    void queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
  };
}

export function useUpdateProfile() {
  const invalidate = useInvalidateOwnProfile();

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => updateMyProfile(payload),
    onSuccess: invalidate,
  });
}

export function useUpdateAddress() {
  const invalidate = useInvalidateOwnProfile();

  return useMutation({
    mutationFn: (payload: UpdateAddressPayload) => updateMyAddress(payload),
    onSuccess: invalidate,
  });
}

export function useUploadAvatar() {
  const invalidate = useInvalidateOwnProfile();

  return useMutation({
    mutationFn: (file: File) => uploadMyProfileImage(file),
    onSuccess: invalidate,
  });
}

/** `GET /users` — admin paginated list. */
export function useUsers(params: UserListParams = {}) {
  return useQuery({
    queryKey: queryKeys.users.list(
      params as unknown as Record<string, unknown>,
    ),
    queryFn: () => getUsers(params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    retry: userQueryRetry,
  });
}

/** `GET /users/:id` — admin user detail. */
export function useUser(id: string) {
  return useQuery({
    queryKey: queryKeys.users.detail(id),
    queryFn: () => getUserById(id),
    enabled: id.length > 0,
    staleTime: 30_000,
    retry: userQueryRetry,
  });
}

/** Admin user mutations: refresh the user caches and the audit log list. */
export function useUserActions() {
  const queryClient = useQueryClient();

  const invalidateAdminUsers = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.users.all() });
    void queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
  };

  const changeRole = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateUserRolePayload;
    }) => updateUserRole(id, payload),
    onSuccess: invalidateAdminUsers,
  });

  const suspend = useMutation({
    mutationFn: (id: string) => suspendUser(id),
    onSuccess: invalidateAdminUsers,
  });

  const activate = useMutation({
    mutationFn: (id: string) => activateUser(id),
    onSuccess: invalidateAdminUsers,
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: invalidateAdminUsers,
  });

  return { changeRole, suspend, activate, remove };
}
