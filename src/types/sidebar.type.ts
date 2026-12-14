import type { LucideIcon } from "lucide-react";

/** One navigation entry. `url` is the real route the item opens. */
export interface SidebarItem {
  title: string;
  url: string;
  icon: LucideIcon;
}

/** A labelled block of navigation entries, e.g. "Workspace" or "Account". */
export interface SidebarGroup {
  title: string;
  items: SidebarItem[];
}
