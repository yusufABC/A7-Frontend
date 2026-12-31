"use client";

import { KeyRound } from "lucide-react";
import Link from "next/link";
import { AddressForm } from "@/components/modules/profile/address-form";
import { AvatarUploader } from "@/components/modules/profile/avatar-uploader";
import { ProfileForm } from "@/components/modules/profile/profile-form";
import { ErrorPanel } from "@/components/modules/public/error-panel";
import { UserAvatar } from "@/components/modules/public/user-avatar";
import {
  RoleBadge,
  UserStatusBadge,
} from "@/components/modules/users/user-badges";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useProfileMe } from "@/hooks/user.hook";
import { getApiErrorMessage } from "@/lib/apiError";
import { formatDate } from "@/lib/format";

export default function ProfilePage() {
  const profileQuery = useProfileMe();
  const user = profileQuery.data;

  return (
    <section className="flex flex-col gap-6">
      <header className="border-b border-border pb-5">
        <h1 className="text-xl font-semibold text-foreground">Profile</h1>
        <p className="mt-2 max-w-[68ch] text-sm text-muted-foreground">
          Manage your contact details, service address, and profile photo.
        </p>
      </header>

      {profileQuery.isPending ? (
        <div
          className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start"
          aria-hidden="true"
        >
          <div className="flex flex-col gap-5">
            <Skeleton className="h-56 w-full rounded-lg" />
            <Skeleton className="h-72 w-full rounded-lg" />
          </div>
          <div className="flex flex-col gap-5">
            <Skeleton className="h-64 w-full rounded-lg" />
            <Skeleton className="h-48 w-full rounded-lg" />
          </div>
        </div>
      ) : null}

      {profileQuery.isError ? (
        <ErrorPanel
          title="Can't load your profile"
          message={getApiErrorMessage(profileQuery.error)}
          onRetry={() => void profileQuery.refetch()}
          isRetrying={profileQuery.isFetching}
        />
      ) : null}

      {user ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <div className="flex flex-col gap-5">
            <section
              aria-labelledby="profile-personal-heading"
              className="rounded-lg border border-border bg-surface p-5"
            >
              <h2
                id="profile-personal-heading"
                className="text-md font-semibold text-foreground"
              >
                Personal info
              </h2>
              <p className="mt-1 max-w-[68ch] text-sm text-muted-foreground">
                Your name and phone appear on requests, estimates, and work
                orders.
              </p>
              <div className="mt-4">
                <ProfileForm user={user} />
              </div>
            </section>

            <section
              aria-labelledby="profile-address-heading"
              className="rounded-lg border border-border bg-surface p-5"
            >
              <h2
                id="profile-address-heading"
                className="text-md font-semibold text-foreground"
              >
                Service address
              </h2>
              <p className="mt-1 max-w-[68ch] text-sm text-muted-foreground">
                Where technicians should arrive for your bookings.
              </p>
              <div className="mt-4">
                <AddressForm user={user} />
              </div>
            </section>
          </div>

          <aside className="flex flex-col gap-5 lg:sticky lg:top-20">
            <section
              aria-labelledby="profile-photo-heading"
              className="rounded-lg border border-border bg-surface p-5"
            >
              <h2
                id="profile-photo-heading"
                className="text-md font-semibold text-foreground"
              >
                Profile photo
              </h2>
              <div className="mt-4">
                <AvatarUploader user={user} />
              </div>
            </section>

            <section
              aria-labelledby="profile-account-heading"
              className="rounded-lg border border-border bg-surface p-5"
            >
              <h2
                id="profile-account-heading"
                className="text-md font-semibold text-foreground"
              >
                Account
              </h2>
              <div className="mt-4 flex items-center gap-3">
                <UserAvatar
                  name={user.name}
                  imageUrl={user.imageUrl}
                  size="md"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {user.name}
                  </p>
                  <p className="truncate font-mono text-xs text-muted-foreground">
                    {user.email}
                  </p>
                </div>
              </div>
              <dl className="mt-4 flex flex-col gap-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Role</dt>
                  <dd>
                    <RoleBadge role={user.role} />
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Status</dt>
                  <dd>
                    <UserStatusBadge status={user.status} />
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Member since</dt>
                  <dd className="font-mono text-xs tabular-nums text-foreground">
                    {formatDate(user.createdAt)}
                  </dd>
                </div>
              </dl>
            </section>

            <section
              aria-labelledby="profile-password-heading"
              className="rounded-lg border border-border bg-surface p-5"
            >
              <h2
                id="profile-password-heading"
                className="text-md font-semibold text-foreground"
              >
                Password
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Password changes use the email reset flow. Request a code and
                set a new password from there.
              </p>
              <Link
                href="/forgot-password"
                className={`${buttonVariants({ variant: "outline", size: "sm" })} mt-3 min-h-11`}
              >
                <KeyRound aria-hidden="true" />
                Reset password
              </Link>
            </section>
          </aside>
        </div>
      ) : null}
    </section>
  );
}
