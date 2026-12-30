import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentResultBanner } from "@/components/modules/invoices/payment-result-banner";
import { ClosingCta } from "@/components/modules/public/closing-cta";
import { Hero } from "@/components/modules/public/hero";
import { HowItWorks } from "@/components/modules/public/how-it-works";
import { PopularServices } from "@/components/modules/public/popular-services";

export const metadata: Metadata = {
  title: "Field service, tracked end to end",
  description:
    "Browse field services with base prices and durations, send a request, and follow it from approval to payment.",
};

export default function HomePage() {
  return (
    <>
      <Suspense fallback={null}>
        <PaymentResultBanner />
      </Suspense>
      <Hero />
      <HowItWorks />
      <PopularServices />
      <ClosingCta />
    </>
  );
}
