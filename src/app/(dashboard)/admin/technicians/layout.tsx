import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Technicians",
};

export default function TechniciansLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
