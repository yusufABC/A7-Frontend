import {
  ClipboardCheck,
  ClipboardList,
  FileText,
  LayoutDashboard,
  ReceiptText,
} from "lucide-react";
import type { SidebarGroup } from "@/types";
import { accountRoutes } from "./shared.routes";

export const managerRoutes: SidebarGroup[] = [
  {
    title: "Dispatch",
    items: [
      { title: "Overview", url: "/manager", icon: LayoutDashboard },
      {
        title: "Request review",
        url: "/manager/requests",
        icon: ClipboardCheck,
      },
      {
        title: "Work orders",
        url: "/manager/work-orders",
        icon: ClipboardList,
      },
      { title: "Invoices", url: "/manager/invoices", icon: ReceiptText },
      { title: "Estimates", url: "/manager/estimates", icon: FileText },
    ],
  },
  ...accountRoutes,
];
