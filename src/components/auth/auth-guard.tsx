"use client";

import { CircleAlert, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { AuthLoading } from "@/components/auth/auth-loading";
import { Button, buttonVariants } from "@/components/ui/button";
import { useMe } from "@/hooks/auth";
import { getApiErrorMessage, getApiStatusCode } from "@/lib/apiError";

/**
 * Session gate for every dashboard route. A 401 is the normal signed-out
 * answer and sends the visitor to `/login`; a network or server failure keeps
 * the visitor here with a retry, so a dropped connection never looks like a
 * deliberate sign-out.
 */
export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const {
    data: user,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useMe();

  const status = getApiStatusCode(error);
  const signedOut = isError && (status === 401 || status === 403);
  const checkFailed = isError && !signedOut;

  useEffect(() => {
    if (isPending) return;
    if (signedOut || (!user && !checkFailed)) router.replace("/login");
  }, [isPending, signedOut, checkFailed, user, router]);

  if (isPending) return <AuthLoading />;

  if (signedOut) {
    return <AuthLoading label="Session ended. Redirecting to sign in" />;
  }

  if (checkFailed) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
        <div className="w-full max-w-md">
          <p className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
            <CircleAlert
              aria-hidden="true"
              className="size-4 shrink-0 text-signal-danger"
            />
            Session check failed
          </p>

          <h1 className="mt-4 text-xl text-foreground">
            Can&apos;t confirm your session
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {getApiErrorMessage(error)}
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            <Button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
            >
              <RefreshCw
                aria-hidden="true"
                className={isFetching ? "animate-spin" : undefined}
              />
              {isFetching ? "Checking" : "Try again"}
            </Button>
            <Link
              href="/login"
              className={buttonVariants({ variant: "outline" })}
            >
              Sign in
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!user) {
    return <AuthLoading label="Redirecting to sign in" />;
  }

  return <>{children}</>;
}
