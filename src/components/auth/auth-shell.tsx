import { LockKeyhole, MailCheck, ShieldCheck } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

const FACTS = [
  {
    icon: ShieldCheck,
    title: "Role-aware access",
    description: "Every account lands in the workspace built for its role.",
  },
  {
    icon: MailCheck,
    title: "Verified sign-up",
    description: "A 6-digit email code confirms each new account.",
  },
  {
    icon: LockKeyhole,
    title: "Cookie sessions",
    description:
      "Tokens stay in httpOnly cookies, out of reach of page scripts.",
  },
];

/**
 * Split auth frame: graphite statement panel on wide screens, a single
 * left-aligned form column on phones. No card-in-card, no gradient.
 */
export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-background lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <aside className="hidden bg-graphite px-10 py-12 lg:flex lg:flex-col lg:justify-between xl:px-14">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-sm text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <span
              aria-hidden="true"
              className="h-6 w-[3px] rounded-full bg-primary"
            />
            <span className="font-mono text-md font-semibold tracking-wide">
              FSMS
            </span>
          </Link>
          <p className="mt-1.5 pl-[22px] font-mono text-xs text-graphite-text">
            Field service management
          </p>
        </div>

        <div className="max-w-[34ch]">
          <p className="text-2xl text-white">
            Work arrives, gets assigned, gets done.
          </p>
          <p className="mt-4 text-md text-graphite-text">
            One shared queue for requests, estimates, and field jobs, with the
            status visible to everyone who needs it.
          </p>
        </div>

        <ul className="flex flex-col gap-5 border-t border-graphite-hover pt-6">
          {FACTS.map((fact) => (
            <li key={fact.title} className="flex items-start gap-3">
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border border-graphite-hover bg-graphite-hover">
                <fact.icon aria-hidden="true" className="size-4 text-primary" />
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-sm font-medium text-white">
                  {fact.title}
                </span>
                <span className="text-sm text-graphite-text">
                  {fact.description}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </aside>

      <div className="flex min-h-dvh flex-col px-4 py-6 sm:px-8 lg:px-12 lg:py-10">
        <header className="flex items-center gap-2.5 lg:hidden">
          <span
            aria-hidden="true"
            className="h-5 w-[3px] rounded-full bg-primary"
          />
          <Link
            href="/"
            className="font-mono text-sm font-semibold text-foreground"
          >
            FSMS
          </Link>
          <span className="font-mono text-xs text-muted-foreground">
            Field service
          </span>
        </header>

        <main
          id="main"
          className="flex flex-1 items-center justify-center py-8 sm:py-12"
        >
          <div className="w-full max-w-[400px]">{children}</div>
        </main>

        <footer className="border-t border-border pt-4">
          <p className="text-xs text-muted-foreground">
            Field service management system
          </p>
        </footer>
      </div>
    </div>
  );
}
