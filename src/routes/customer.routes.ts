import {
  ClipboardList,
  Compass,
  LayoutDashboard,
  ReceiptText,
  UserRoundPlus,
} from "lucide-react";
import type { SidebarGroup } from "@/types";
import { accountRoutes } from "./shared.routes";

export const customerRoutes: SidebarGroup[] = [
  {
    title: "Workspace",
    items: [
      { title: "Overview", url: "/customer", icon: LayoutDashboard },
      { title: "Explore services", url: "/services", icon: Compass },
      {
        title: "My requests",
        url: "/customer/requests",
        icon: ClipboardList,
      },
      { title: "Invoices", url: "/customer/invoices", icon: ReceiptText },
      {
        title: "Apply as technician",
        url: "/customer/apply",
        icon: UserRoundPlus,
      },
    ],
  },
  ...accountRoutes,
];
