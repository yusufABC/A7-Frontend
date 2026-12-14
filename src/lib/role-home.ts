import type { Role } from "@/types";

/** Where each role lands after a successful sign-in. Mirrors the route map. */
const ROLE_HOME: Record<Role, string> = {
  CUSTOMER: "/customer",
  TECHNICIAN: "/technician",
  MANAGER: "/manager",
  ADMIN: "/admin",
};

export function getRoleHome(role: Role): string {
  return ROLE_HOME[role];
}

/**
 * After sign-in, honour a `?next=` destination only when it stays inside the
 * account's own area. Anything else (other roles, external URLs, `//host`)
 * falls back to the role home so a link can never bounce a user across roles.
 */
export function resolveAfterLoginPath(
  role: Role,
  nextPath: string | null | undefined,
): string {
  const home = getRoleHome(role);

  if (!nextPath || !nextPath.startsWith("/") || nextPath.startsWith("//")) {
    return home;
  }

  const [pathname = ""] = nextPath.split("?");
  if (pathname === home || pathname.startsWith(`${home}/`)) {
    return nextPath;
  }

  return home;
}
