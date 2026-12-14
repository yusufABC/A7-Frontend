import type { Metadata } from "next";
import { ServicesCatalog } from "@/components/modules/public/services-catalog";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Every active service with its base price, required skill, and typical duration.",
};

export default function ServicesPage() {
  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <header className="max-w-[68ch]">
        <h1 className="text-2xl text-foreground sm:text-3xl">Services</h1>
        <p className="mt-2 text-md text-muted-foreground">
          Every active service with its base price, required skill, and typical
          duration. Pick one to start a request.
        </p>
      </header>

      <div className="mt-8">
        <ServicesCatalog />
      </div>
    </div>
  );
}
