import type { Metadata } from "next";
import { NotificationList } from "@/components/modules/notifications/notification-list";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return <NotificationList />;
}
