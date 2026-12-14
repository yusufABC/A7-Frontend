import {
  Boxes,
  ClipboardList,
  HardHat,
  LayoutDashboard,
  ReceiptText,
  ScrollText,
  UserRoundCheck,
  Users,
} from "lucide-react";
import type { SidebarGroup } from "@/types";
import { accountRoutes } from "./shared.routes";

export const adminRoutes: SidebarGroup[] = [
  {
    title: "Administration",
    items: [
      { title: "Overview", url: "/admin", icon: LayoutDashboard },
      { title: "Users", url: "/admin/users", icon: Users },
      { title: "Services", url: "/admin/services", icon: Boxes },
      {
        title: "Applications",
        url: "/admin/applications",
        icon: UserRoundCheck,
      },
      { title: "Technicians", url: "/admin/technicians", icon: HardHat },
    ],
  },
  {
    title: "Operations",
    items: [
      { title: "Requests", url: "/admin/requests", icon: ClipboardList },
      {
        title: "Work orders",
        url: "/admin/work-orders",
        icon: ClipboardList,
      },
      { title: "Invoices", url: "/admin/invoices", icon: ReceiptText },
      { title: "Audit logs", url: "/admin/audit-logs", icon: ScrollText },
    ],
  },
  ...accountRoutes,
];
