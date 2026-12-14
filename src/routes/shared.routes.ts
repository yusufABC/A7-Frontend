import { Bell, UserRound } from "lucide-react";
import type { SidebarGroup } from "@/types";

/** Every signed-in role reaches its notifications and its own profile. */
export const accountRoutes: SidebarGroup[] = [
  {
    title: "Account",
    items: [
      { title: "Notifications", url: "/notifications", icon: Bell },
      { title: "Profile", url: "/settings/profile", icon: UserRound },
    ],
  },
];
