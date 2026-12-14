import type { Role, SidebarGroup, SidebarItem } from "@/types";
import { adminRoutes } from "./admin.routes";
import { customerRoutes } from "./customer.routes";
import { managerRoutes } from "./manager.routes";
import { technicianRoutes } from "./technician.routes";

const ROUTES_BY_ROLE: Record<Role, SidebarGroup[]> = {
  CUSTOMER: customerRoutes,
  TECHNICIAN: technicianRoutes,
  MANAGER: managerRoutes,
  ADMIN: adminRoutes,
};

const ALL_GROUPS: SidebarGroup[] = Object.values(ROUTES_BY_ROLE).flat();

/**
 * Role homes are dashboards, not sections. `/admin` must not stay active while
 * `/admin/users` is open, so these URLs only match exactly.
 */
const EXACT_ONLY_URLS = new Set([
  "/customer",
  "/technician",
  "/manager",
  "/admin",
]);

export function getRoleRoutes(role: Role): SidebarGroup[] {
  return ROUTES_BY_ROLE[role];
}

export function isNavItemActive(pathname: string, url: string): boolean {
  if (pathname === url) return true;
  if (EXACT_ONLY_URLS.has(url)) return false;
  return pathname.startsWith(`${url}/`);
}

function findActiveItem(
  groups: SidebarGroup[],
  pathname: string,
): SidebarItem | undefined {
  let match: SidebarItem | undefined;

  for (const group of groups) {
    for (const item of group.items) {
      if (!isNavItemActive(pathname, item.url)) continue;
      if (!match || item.url.length > match.url.length) match = item;
    }
  }

  return match;
}

/**
 * Title shown in the topbar. Shared routes such as `/services` only appear in
 * the customer table, so fall back to the full table before giving up.
 */
export function getPageTitle(role: Role, pathname: string): string {
  const item =
    findActiveItem(getRoleRoutes(role), pathname) ??
    findActiveItem(ALL_GROUPS, pathname);

  return item?.title ?? "Dashboard";
}
