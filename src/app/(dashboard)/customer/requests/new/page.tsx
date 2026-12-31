import type { Metadata } from "next";
import { PageHeader } from "@/components/common/page-header";
import { CreateRequestForm } from "@/components/modules/requests/create-request-form";

export const metadata: Metadata = { title: "Create service request" };

export default function NewCustomerRequestPage() {
  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        title="Create a service request"
        description="Describe the work, choose a preferred time, and attach supporting files."
      />
      <CreateRequestForm />
    </section>
  );
}
