import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Professional profile",
};

export default function TechnicianProfileLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
