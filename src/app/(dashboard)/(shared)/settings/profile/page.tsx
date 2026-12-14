import type { Metadata } from "next";
import { RoutePlaceholder } from "@/components/dashboard/route-placeholder";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <RoutePlaceholder
      title="Profile"
      feature="F12"
      description="Your account details, contact information, and password."
    />
  );
}
