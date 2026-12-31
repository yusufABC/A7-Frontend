import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function ForbiddenLayout({ children }: { children: ReactNode }) {
  return children;
}
