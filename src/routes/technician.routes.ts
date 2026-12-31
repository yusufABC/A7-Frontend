import {
  LayoutDashboard,
  ListChecks,
  Star,
  UserRoundCog,
  Wrench,
} from "lucide-react";
import type { SidebarGroup } from "@/types";
import { accountRoutes } from "./shared.routes";

export const technicianRoutes: SidebarGroup[] = [
  {
    title: "Work",
    items: [
      { title: "Overview", url: "/technician", icon: LayoutDashboard },
      {
        title: "Assignments",
        url: "/technician/assignments",
        icon: ListChecks,
      },
      { title: "My jobs", url: "/technician/jobs", icon: Wrench },
      {
        title: "Professional profile",
        url: "/technician/profile",
        icon: UserRoundCog,
      },
      { title: "Reviews", url: "/technician/reviews", icon: Star },
    ],
  },
  ...accountRoutes,
];
