import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Apply as technician",
};

export default function ApplyLayout({ children }: { children: ReactNode }) {
  return children;
}
