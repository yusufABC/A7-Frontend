import { FileQuestion } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <p className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
          <FileQuestion
            aria-hidden="true"
            className="size-4 shrink-0 text-primary"
          />
          404
        </p>

        <h1 className="mt-4 text-xl font-semibold text-foreground">
          Page not found
        </h1>
        <p className="mt-2 max-w-[56ch] text-sm leading-6 text-muted-foreground">
          The page you asked for does not exist or has moved. Check the address,
          or open your dashboard to keep working.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          <Link href="/" className={buttonVariants()}>
            Back to home
          </Link>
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
