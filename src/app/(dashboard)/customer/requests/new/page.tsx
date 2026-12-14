import type { Metadata } from "next";
import { CreateRequestForm } from "@/components/modules/requests/create-request-form";

export const metadata: Metadata = { title: "Create service request" };

export default function NewCustomerRequestPage() {
  return (
    <section className="flex flex-col gap-5">
      <header className="border-b border-border pb-5">
        <h1 className="text-xl text-foreground">Create a service request</h1>
        <p className="mt-2 max-w-[62ch] text-sm text-muted-foreground">
          Describe the work, choose a preferred time, and attach supporting
          files.
        </p>
      </header>
      <CreateRequestForm />
    </section>
  );
}
