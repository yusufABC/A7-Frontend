import type { ReactNode } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";

/** Every signed-in area sits behind this gate. */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <AuthGuard>{children}</AuthGuard>;
}
