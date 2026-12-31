"use client";

import { FileQuestion, ScrollText } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Breadcrumb } from "@/components/modules/public/breadcrumb";
import { ErrorPanel } from "@/components/modules/public/error-panel";
import { UserAvatar } from "@/components/modules/public/user-avatar";
import { UserActions } from "@/components/modules/users/user-actions";
import {
  RoleBadge,
  UserStatusBadge,
} from "@/components/modules/users/user-badges";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMe } from "@/hooks/auth";
import { useUser } from "@/hooks/user.hook";
import { getApiErrorMessage, getApiStatusCode } from "@/lib/apiError";
import { formatDateTime } from "@/lib/format";
import { AUTH_PROVIDER_LABELS, type User } from "@/types";

function DetailSkeleton() {
  return (
    <div aria-hidden="true">
      <Skeleton className="h-5 w-48" />
      <Skeleton className="mt-5 h-8 w-64" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <Skeleton className="h-40 w-full rounded-lg" />
          <Skeleton className="h-40 w-full rounded-lg" />
        </div>
        <Skeleton className="h-72 w-full rounded-lg" />
      </div>
    </div>
  );
}

function hasAddress(user: User): boolean {
  return Boolean(
    user.addressLine || user.city || user.district || user.postalCode,
  );
}

export function UserDetail({ id }: { id: string }) {
  const router = useRouter();
  const query = useUser(id);
  const { data: me } = useMe();
  const user = query.data;
  const statusCode = query.isError ? getApiStatusCode(query.error) : undefined;

  if (query.isPending) return <DetailSkeleton />;

  if (statusCode === 404) {
    return (
      <div className="rounded-lg border border-border bg-surface p-6">
        <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <FileQuestion
            aria-hidden="true"
            className="size-4 text-signal-danger"
          />
          User not found.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          The account may have been deleted or the link is incomplete.
        </p>
        <Link
          href="/admin/users"
          className={`${buttonVariants({ variant: "outline", size: "sm" })} mt-4 min-h-11`}
        >
          Back to users
        </Link>
      </div>
    );
  }

  if (query.isError) {
    return (
      <ErrorPanel
        title="Can't load this user"
        message={getApiErrorMessage(query.error)}
        onRetry={() => void query.refetch()}
        isRetrying={query.isFetching}
      />
    );
  }

  if (!user) return null;

  return (
    <div className="flex flex-col gap-5">
      <Breadcrumb
        items={[{ label: "Users", href: "/admin/users" }, { label: user.name }]}
      />

      <header className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <UserAvatar name={user.name} imageUrl={user.imageUrl} size="lg" />
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold text-foreground">
              {user.name}
            </h1>
            <p className="mt-1 truncate font-mono text-sm text-muted-foreground">
              {user.email}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <RoleBadge role={user.role} />
              <UserStatusBadge status={user.status} />
            </div>
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="flex flex-col gap-5">
          <section className="rounded-lg border border-border bg-surface p-5">
            <h2 className="text-md font-semibold text-foreground">
              Contact details
            </h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Email
                </dt>
                <dd className="mt-1 font-mono text-sm break-all text-foreground">
                  {user.email}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Phone
                </dt>
                <dd className="mt-1 font-mono text-sm tabular-nums text-foreground">
                  {user.phone ?? "Not provided"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Sign-in method
                </dt>
                <dd className="mt-1 text-sm text-foreground">
                  {AUTH_PROVIDER_LABELS[user.authProvider]}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Email verified
                </dt>
                <dd className="mt-1 text-sm text-foreground">
                  {user.emailVerified ? "Verified" : "Not verified"}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-lg border border-border bg-surface p-5">
            <h2 className="text-md font-semibold text-foreground">
              Service address
            </h2>
            {hasAddress(user) ? (
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium text-muted-foreground">
                    Address line
                  </dt>
                  <dd className="mt-1 max-w-[68ch] text-sm text-foreground">
                    {user.addressLine ?? "Not provided"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">
                    City
                  </dt>
                  <dd className="mt-1 text-sm text-foreground">
                    {user.city ?? "Not provided"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">
                    District
                  </dt>
                  <dd className="mt-1 text-sm text-foreground">
                    {user.district ?? "Not provided"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">
                    Postal code
                  </dt>
                  <dd className="mt-1 font-mono text-sm tabular-nums text-foreground">
                    {user.postalCode ?? "Not provided"}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                No address on file. The user can add one from their profile.
              </p>
            )}
          </section>

          <section className="rounded-lg border border-border bg-surface p-5">
            <h2 className="text-md font-semibold text-foreground">Activity</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Account created
                </dt>
                <dd className="mt-1 font-mono text-sm tabular-nums text-foreground">
                  {formatDateTime(user.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Last updated
                </dt>
                <dd className="mt-1 font-mono text-sm tabular-nums text-foreground">
                  {formatDateTime(user.updatedAt)}
                </dd>
              </div>
              {user.deletedAt ? (
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">
                    Deleted
                  </dt>
                  <dd className="mt-1 font-mono text-sm tabular-nums text-foreground">
                    {formatDateTime(user.deletedAt)}
                  </dd>
                </div>
              ) : null}
            </dl>
          </section>
        </div>

        <aside className="flex flex-col gap-5 lg:sticky lg:top-20">
          <section className="rounded-lg border border-border bg-surface p-5">
            <h2 className="text-md font-semibold text-foreground">
              Account actions
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Role, access, and deletion controls.
            </p>
            <div className="mt-4">
              <UserActions
                user={user}
                currentUserId={me?.id}
                variant="panel"
                onDeleted={() => router.replace("/admin/users")}
              />
            </div>
          </section>

          <section className="rounded-lg border border-border bg-surface p-5">
            <h2 className="text-md font-semibold text-foreground">
              Audit trail
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Role changes, suspensions, and deletions are recorded in the audit
              log.
            </p>
            <Link
              href="/admin/audit-logs"
              className={`${buttonVariants({ variant: "outline", size: "sm" })} mt-3 min-h-11`}
            >
              <ScrollText aria-hidden="true" />
              Open audit logs
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
