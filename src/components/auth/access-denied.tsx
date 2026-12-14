import { FileQuestion } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { getRoleHome } from "@/lib/role-home";
import { ROLE_LABELS, type Role } from "@/types";

/**
 * Answer for a role that opened an area outside its own. The screen presents
 * the route as not existing for this account instead of revealing that it is
 * someone else's area, and offers the account's own dashboard.
 */
export function AccessDenied({ role }: { role: Role }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <p className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
          <FileQuestion aria-hidden="true" className="size-4 shrink-0" />
          404
        </p>

        <h1 className="mt-4 text-xl text-foreground">Page not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This page does not exist for your account. You are signed in as{" "}
          {ROLE_LABELS[role]} — open your own dashboard to keep working.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          <Link href={getRoleHome(role)} className={buttonVariants()}>
            Open my dashboard
          </Link>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Public site
          </Link>
        </div>
      </div>
    </main>
  );
}
