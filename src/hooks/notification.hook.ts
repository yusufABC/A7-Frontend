"use client";

import {
  keepPreviousData,
  type QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/api/notification.api";
import { queryKeys } from "@/hooks/query-keys";
import { getApiStatusCode } from "@/lib/apiError";
import type {
  ApiMeta,
  NotificationListParams,
  NotificationListResult,
} from "@/types";

const UNREAD_PAGE_LIMIT = 5;

function notificationRetry(failureCount: number, error: Error) {
  const status = getApiStatusCode(error);
  if (status && status < 500) return false;
  return failureCount < 1;
}

/** `GET /notifications` — full list with filters and pagination. */
export function useNotifications(params: NotificationListParams = {}) {
  return useQuery({
    queryKey: queryKeys.notifications.list(
      params as unknown as Record<string, unknown>,
    ),
    queryFn: () => getNotifications(params),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
    retry: notificationRetry,
  });
}

/**
 * Latest unread notifications for the topbar bell. Polling is silent: a failed
 * background request keeps the last successful data and never raises a toast.
 */
export function useUnreadNotifications() {
  return useQuery({
    queryKey: queryKeys.notifications.unread(),
    queryFn: () =>
      getNotifications({
        page: 1,
        limit: UNREAD_PAGE_LIMIT,
        isRead: "false",
      }),
    staleTime: 30_000,
    refetchInterval: 60_000,
    retry: notificationRetry,
  });
}

function decrementMeta(meta: ApiMeta | undefined): ApiMeta | undefined {
  if (!meta) return meta;
  const total = Math.max(0, meta.total - 1);
  return { ...meta, total, totalPages: Math.ceil(total / meta.limit) };
}

function clearMeta(meta: ApiMeta | undefined): ApiMeta | undefined {
  if (!meta) return meta;
  return { ...meta, total: 0, totalPages: 0 };
}

function updateUnreadCache(
  queryClient: QueryClient,
  update: (current: NotificationListResult) => NotificationListResult,
) {
  const current = queryClient.getQueryData<NotificationListResult>(
    queryKeys.notifications.unread(),
  );
  if (!current) return;
  queryClient.setQueryData(queryKeys.notifications.unread(), update(current));
}

function removeFromUnreadCache(queryClient: QueryClient, id: string) {
  updateUnreadCache(queryClient, (current) => {
    if (!current.items.some((item) => item.id === id && !item.isRead)) {
      return current;
    }

    return {
      ...current,
      items: current.items.filter((item) => item.id !== id),
      meta: decrementMeta(current.meta),
    };
  });
}

function clearUnreadCache(queryClient: QueryClient) {
  updateUnreadCache(queryClient, (current) => ({
    ...current,
    items: [],
    meta: clearMeta(current.meta),
  }));
}

function updateListCaches(queryClient: QueryClient, id?: string) {
  for (const query of queryClient
    .getQueryCache()
    .findAll({ queryKey: queryKeys.notifications.lists() })) {
    const params = query.queryKey[2] as NotificationListParams | undefined;
    const isUnreadList = params?.isRead === "false";

    queryClient.setQueryData<NotificationListResult>(
      query.queryKey,
      (current) => {
        if (!current) return current;

        if (id === undefined) {
          return {
            ...current,
            items: isUnreadList
              ? []
              : current.items.map((item) => ({ ...item, isRead: true })),
            meta: isUnreadList ? clearMeta(current.meta) : current.meta,
          };
        }

        if (isUnreadList) {
          if (!current.items.some((item) => item.id === id)) return current;
          return {
            ...current,
            items: current.items.filter((item) => item.id !== id),
            meta: decrementMeta(current.meta),
          };
        }

        return {
          ...current,
          items: current.items.map((item) =>
            item.id === id ? { ...item, isRead: true } : item,
          ),
        };
      },
    );
  }
}

/** Marks one notification read, updating the bell badge before the refetch. */
export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => markNotificationRead(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.notifications.all(),
      });
      removeFromUnreadCache(queryClient, id);
      updateListCaches(queryClient, id);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all(),
      });
    },
  });
}

/** Marks every unread notification read, even ones hidden by current filters. */
export function useMarkAllRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markAllNotificationsRead,
    onMutate: async () => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.notifications.all(),
      });
      clearUnreadCache(queryClient);
      updateListCaches(queryClient);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all(),
      });
    },
  });
}
