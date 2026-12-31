import type { Metadata } from "next";
import { UserDetail } from "@/components/modules/users/user-detail";

export const metadata: Metadata = { title: "User details" };

export default async function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <UserDetail id={id} />;
}
