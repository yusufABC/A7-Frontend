import type { Metadata } from "next";
import { RoutePlaceholder } from "@/components/dashboard/route-placeholder";

export const metadata: Metadata = { title: "Users" };

export default function AdminUsersPage() {
  return (
    <RoutePlaceholder
      title="Users"
      feature="F12"
      description="Manage every account, role, and access status."
    />
  );
}
