"use client";

import { CircleAlert } from "lucide-react";
import { ErrorState } from "@/components/common/error-state";
import { PageHeader } from "@/components/common/page-header";
import { ApplicationForm } from "@/components/modules/applications/application-form";
import { ApplicationStatusCard } from "@/components/modules/applications/application-status-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useMe } from "@/hooks/auth/use-me";
import { useMyTechnicianApplications } from "@/hooks/technician-application.hook";
import { getApiErrorMessage } from "@/lib/apiError";

export default function CustomerApplyPage() {
  const applicationsQuery = useMyTechnicianApplications();
  const meQuery = useMe();

  const applications = applicationsQuery.data ?? [];
  const latest = applications[0];
  const approved = applications.find(
    (application) => application.status === "APPROVED",
  );
  const pending = applications.find(
    (application) => application.status === "PENDING",
  );

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title="Apply as technician"
        description="Submit your professional details and documents for administrator review."
      />

      {approved && meQuery.data?.role === "CUSTOMER" ? (
        <div className="flex items-start gap-2 rounded-md border border-signal-warning/30 bg-signal-warning-surface px-3 py-3 text-sm text-signal-warning">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          Role updated. Please log out and log in again.
        </div>
      ) : null}

      {applicationsQuery.isPending ? (
        <div
          aria-hidden="true"
          className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]"
        >
          <Skeleton className="h-96 w-full rounded-lg" />
          <Skeleton className="h-64 w-full rounded-lg" />
        </div>
      ) : null}

      {applicationsQuery.isError ? (
        <ErrorState
          title="Can't load your applications"
          message={getApiErrorMessage(applicationsQuery.error)}
          onRetry={() => void applicationsQuery.refetch()}
          isRetrying={applicationsQuery.isFetching}
        />
      ) : null}

      {!applicationsQuery.isPending && !applicationsQuery.isError ? (
        pending ? (
          <ApplicationStatusCard application={pending} />
        ) : latest ? (
          <div className="space-y-5">
            <ApplicationStatusCard application={latest} />
            <ApplicationForm />
          </div>
        ) : (
          <ApplicationForm />
        )
      ) : null}
    </section>
  );
}
