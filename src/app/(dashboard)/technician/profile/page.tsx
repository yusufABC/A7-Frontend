"use client";

import { ErrorState } from "@/components/common/error-state";
import { PageHeader } from "@/components/common/page-header";
import { TechnicianProfileForm } from "@/components/modules/technicians/technician-profile-form";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyTechnicianProfile } from "@/hooks/technician/use-my-technician-profile";
import { getApiErrorMessage, getApiStatusCode } from "@/lib/apiError";

export default function TechnicianProfilePage() {
  const profileQuery = useMyTechnicianProfile();
  const notFound =
    profileQuery.isError && getApiStatusCode(profileQuery.error) === 404;

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title="Professional profile"
        description="Keep your title, experience, skills, areas, and availability current."
      />

      {profileQuery.isPending ? (
        <div className="grid gap-4 lg:grid-cols-2" aria-hidden="true">
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-40 w-full rounded-lg lg:col-span-2" />
        </div>
      ) : null}

      {notFound ? (
        <div className="rounded-lg border border-border bg-surface p-5">
          <p className="text-sm font-semibold text-foreground">
            Profile not found
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Contact an administrator to restore or create your technician
            profile.
          </p>
        </div>
      ) : null}

      {profileQuery.isError && !notFound ? (
        <ErrorState
          title="Can't load your profile"
          message={getApiErrorMessage(profileQuery.error)}
          onRetry={() => void profileQuery.refetch()}
          isRetrying={profileQuery.isFetching}
        />
      ) : null}

      {profileQuery.data ? (
        <div className="rounded-lg border border-border bg-surface p-5">
          <TechnicianProfileForm profile={profileQuery.data} />
        </div>
      ) : null}
    </section>
  );
}
