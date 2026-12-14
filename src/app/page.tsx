"use client";

import { CircleAlert, CircleCheck, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { Badge, BadgeDot } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useMe } from "@/hooks/auth/use-me";
import { useServices } from "@/hooks/service/use-services";
import { API_BASE_URL } from "@/lib/apiClient";
import { getApiErrorMessage, getApiStatusCode } from "@/lib/apiError";
import { formatDuration, formatMoney } from "@/lib/format";
import { ROLE_LABELS } from "@/types";

const BUILD_ITEMS = [
  "Typed API client with cookie credentials",
  "Response envelope and error parser",
  "React Query provider with shared query keys",
  "BDT money and Intl date formatters",
  "IBM Plex Sans and Mono mapped to tokens",
  "Dispatch Desk tokens in light and dark",
  "shadcn primitives restyled to the tokens",
  "POST /auth/logout added to the backend",
] as const;

export default function FoundationCheckPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-graphite-hover bg-graphite">
        <div className="mx-auto flex h-14 w-full max-w-[1120px] items-center gap-3 px-4 sm:px-6 lg:px-8">
          <span
            aria-hidden="true"
            className="h-5 w-[3px] rounded-full bg-primary"
          />
          <span className="font-mono text-sm font-semibold text-white">
            FSMS
          </span>
          <span className="hidden text-sm text-graphite-text sm:inline">
            Field service management
          </span>
          <span className="ml-auto font-mono text-xs text-graphite-text">
            F00 foundation
          </span>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-12"
      >
        <div className="max-w-[68ch]">
          <h1 className="text-2xl text-foreground sm:text-3xl">
            Foundation check
          </h1>
          <p className="mt-3 text-md text-muted-foreground">
            This page proves the scaffold works before any feature is built: the
            API client reaches the backend with cookies attached, the response
            envelope parses, and the session cookie is read back.
          </p>
        </div>

        <dl className="mt-6 grid gap-x-8 gap-y-3 border-y border-border py-4 sm:grid-cols-2">
          <MetaItem label="API base">
            <span className="[overflow-wrap:anywhere]">{API_BASE_URL}</span>
          </MetaItem>
          <MetaItem label="Credentials">
            <span>httpOnly cookies, credentials included</span>
          </MetaItem>
          <MetaItem label="Envelope">
            <span>{"{ success, statusCode, message, data }"}</span>
          </MetaItem>
          <MetaItem label="Session probe">
            <span>GET /auth/me, cookie required</span>
          </MetaItem>
        </dl>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
          <ServicesPanel />
          <SessionPanel />
        </div>

        <section aria-labelledby="build-heading" className="mt-10">
          <h2 id="build-heading" className="text-lg text-foreground">
            What this build includes
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {BUILD_ITEMS.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm">
                <CircleCheck
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-signal-success"
                />
                <span className="text-muted-foreground">{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-10 border-t border-border pt-5 text-sm text-muted-foreground">
          Next step: F01 adds email and password sign-in, email verification,
          and Google sign-in.
        </p>
      </main>
    </div>
  );
}

function MetaItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-3">
      <dt className="shrink-0 text-xs font-medium text-muted-foreground">
        {label}
      </dt>
      <dd className="font-mono text-xs text-foreground">{children}</dd>
    </div>
  );
}

function ServicesPanel() {
  const { data, error, isPending, isError, refetch, isFetching } =
    useServices();
  const services = data ?? [];

  return (
    <Card className="self-start">
      <CardHeader>
        <CardTitle>Services</CardTitle>
        <CardDescription>
          Public catalog read through the typed API client.
        </CardDescription>
        <CardAction>
          {isPending ? null : isError ? (
            <Badge variant="danger">
              <BadgeDot />
              Request failed
            </Badge>
          ) : (
            <Badge variant="outline">
              <span className="font-mono tabular-nums">{services.length}</span>
              published
            </Badge>
          )}
        </CardAction>
      </CardHeader>

      <CardContent className="px-0">
        <output aria-live="polite" className="sr-only">
          {isPending
            ? "Loading services"
            : isError
              ? "Services could not be loaded"
              : `${services.length} services loaded`}
        </output>

        {isPending ? (
          <div
            aria-hidden="true"
            className="space-y-3 border-t border-border px-5 py-4"
          >
            {[0, 1, 2, 3].map((row) => (
              <div key={row} className="flex items-center gap-4">
                <Skeleton className="h-3 w-40" />
                <Skeleton className="ml-auto h-3 w-14" />
                <Skeleton className="h-3 w-20" />
              </div>
            ))}
          </div>
        ) : null}

        {isError ? (
          <div className="border-t border-border px-5 py-6">
            <p className="flex items-start gap-2 text-sm font-medium text-signal-danger">
              <CircleAlert
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              Can&apos;t load the service list.
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {getApiErrorMessage(error)}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => void refetch()}
              disabled={isFetching}
            >
              <RefreshCw
                aria-hidden="true"
                className={isFetching ? "animate-spin" : undefined}
              />
              Retry
            </Button>
          </div>
        ) : null}

        {!isPending && !isError && services.length === 0 ? (
          <div className="border-t border-border px-5 py-6">
            <p className="text-sm font-medium text-foreground">
              No services published yet.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Run the backend seed script, or add a service from the admin
              catalog in F16.
            </p>
          </div>
        ) : null}

        {!isPending && !isError && services.length > 0 ? (
          <Table>
            <TableCaption className="sr-only">
              Published services returned by GET /services
            </TableCaption>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead scope="col">Service</TableHead>
                <TableHead scope="col" className="text-right">
                  Duration
                </TableHead>
                <TableHead scope="col" className="text-right">
                  Base price
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {services.map((service) => (
                <TableRow key={service.id}>
                  <TableCell className="max-w-[30ch] whitespace-normal">
                    <span className="block font-medium text-foreground">
                      {service.name}
                    </span>
                    <span className="mt-0.5 block font-mono text-xs text-muted-foreground">
                      {service.requiredSkill}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs tabular-nums text-muted-foreground">
                    {formatDuration(service.estimatedDurationMinutes)}
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm tabular-nums text-foreground">
                    {formatMoney(service.basePriceAmount)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : null}
      </CardContent>
    </Card>
  );
}

function SessionPanel() {
  const {
    data: user,
    error,
    isPending,
    isError,
    refetch,
    isFetching,
  } = useMe();
  const status = getApiStatusCode(error);
  const signedOut = isError && status === 401;

  return (
    <Card className="self-start">
      <CardHeader>
        <CardTitle>Session</CardTitle>
        <CardDescription>Cookie read from GET /auth/me.</CardDescription>
        <CardAction>
          {isPending ? null : signedOut ? (
            <Badge variant="neutral">
              <BadgeDot />
              Signed out
            </Badge>
          ) : isError ? (
            <Badge variant="danger">
              <BadgeDot />
              Check failed
            </Badge>
          ) : (
            <Badge variant="success">
              <BadgeDot />
              Signed in
            </Badge>
          )}
        </CardAction>
      </CardHeader>

      <CardContent>
        {isPending ? (
          <div aria-hidden="true" className="space-y-3">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-44" />
            <Skeleton className="h-3 w-32" />
          </div>
        ) : null}

        {signedOut ? (
          <>
            <p className="text-sm text-foreground">
              No session cookie was sent with the request.
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              A 401 response is the correct result while signed out. Sign-in
              arrives in F01, then this panel shows the account behind the
              cookie.
            </p>
          </>
        ) : null}

        {isError && !signedOut ? (
          <>
            <p className="flex items-start gap-2 text-sm font-medium text-signal-danger">
              <CircleAlert
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              Can&apos;t read the session.
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {getApiErrorMessage(error)}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => void refetch()}
              disabled={isFetching}
            >
              <RefreshCw
                aria-hidden="true"
                className={isFetching ? "animate-spin" : undefined}
              />
              Retry
            </Button>
          </>
        ) : null}

        {user ? (
          <dl className="space-y-3">
            <SessionRow label="Name" value={user.name} />
            <SessionRow label="Email" value={user.email} mono />
            <SessionRow label="Role" value={ROLE_LABELS[user.role]} />
            <SessionRow
              label="Status"
              value={user.status === "ACTIVE" ? "Active" : user.status}
            />
          </dl>
        ) : null}
      </CardContent>
    </Card>
  );
}

function SessionRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd
        className={
          mono
            ? "min-w-0 truncate font-mono text-xs text-foreground"
            : "min-w-0 truncate text-sm text-foreground"
        }
      >
        {value}
      </dd>
    </div>
  );
}
