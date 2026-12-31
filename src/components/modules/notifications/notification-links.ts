import type { NotificationCategory, Role } from "@/types";

/**
 * Notifications have no deep-link column, so route by category. Each role is
 * sent only to a page its RoleGuard allows, which keeps the bell useful for
 * customers, technicians, managers, and admins alike.
 */
const ROUTES_BY_CATEGORY: Record<NotificationCategory, Record<Role, string>> = {
  ASSIGNMENT: {
    CUSTOMER: "/customer/requests",
    TECHNICIAN: "/technician/assignments",
    MANAGER: "/manager/work-orders",
    ADMIN: "/admin/work-orders",
  },
  ESTIMATE: {
    CUSTOMER: "/customer/requests",
    TECHNICIAN: "/technician/jobs",
    MANAGER: "/manager/estimates",
    ADMIN: "/admin/work-orders",
  },
  PAYMENT: {
    CUSTOMER: "/customer/invoices",
    TECHNICIAN: "/technician/jobs",
    MANAGER: "/manager/invoices",
    ADMIN: "/admin/invoices",
  },
  COMPLETION: {
    CUSTOMER: "/customer/requests",
    TECHNICIAN: "/technician/jobs",
    MANAGER: "/manager/work-orders",
    ADMIN: "/admin/work-orders",
  },
};

export function getNotificationHref(
  category: NotificationCategory,
  role: Role,
): string {
  return ROUTES_BY_CATEGORY[category][role];
}
