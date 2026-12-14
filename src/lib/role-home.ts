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
