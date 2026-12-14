"use client";

import { cn } from "cn";
import { Globe } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getRoleRoutes, isNavItemActive } from "@/routes";
import { ROLE_LABELS, type Role } from "@/types";

/**
 * Graphite navigation rail. The shared visual signature is the 3 px amber
 * marker on the active row; everything else stays quiet and mono-labelled.
 * The same component serves the fixed desktop rail and the mobile sheet.
 */
export function DashboardSidebar({
  role,
  onNavigate,
}: {
  role: Role;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const groups = getRoleRoutes(role);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-14 shrink-0 flex-col justify-center border-b border-graphite-hover pr-14 pl-4">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex w-fit items-center gap-2.5 rounded-sm"
        >
          <span
            aria-hidden="true"
            className="h-5 w-[3px] rounded-full bg-primary"
          />
          <span className="font-mono text-sm font-semibold text-white">
            FSMS
          </span>
        </Link>
        <span className="pl-[13px] font-mono text-xs text-graphite-text">
          {ROLE_LABELS[role]} workspace
        </span>
      </div>

      <nav
        aria-label="Dashboard sections"
        className="min-h-0 flex-1 overflow-y-auto px-2 py-4"
      >
        {groups.map((group) => (
          <div key={group.title} className="mb-5 last:mb-0">
            <p className="px-2.5 pb-1.5 font-mono text-xs text-graphite-text/75">
              {group.title}
            </p>

            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const active = isNavItemActive(pathname, item.url);

                return (
                  <li key={item.url}>
                    <Link
                      href={item.url}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group/nav relative flex h-11 items-center gap-2.5 rounded-md pr-2 pl-3.5 text-sm transition-colors duration-150 lg:h-9",
                        active
                          ? "bg-graphite-hover font-medium text-white"
                          : "text-graphite-text hover:bg-graphite-hover hover:text-white",
                      )}
                    >
                      {active ? (
                        <span
                          aria-hidden="true"
                          className="absolute top-1.5 bottom-1.5 left-0 w-[3px] rounded-full bg-primary"
                        />
                      ) : null}

                      <item.icon
                        aria-hidden="true"
                        className={cn(
                          "size-4 shrink-0",
                          active
                            ? "text-primary"
                            : "text-graphite-text group-hover/nav:text-white",
                        )}
                      />

                      <span className="truncate">{item.title}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-graphite-hover px-2 py-3">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex h-11 items-center gap-2.5 rounded-md px-3 text-sm text-graphite-text transition-colors duration-150 hover:bg-graphite-hover hover:text-white lg:h-9"
        >
          <Globe aria-hidden="true" className="size-4 shrink-0" />
          Public site
        </Link>
      </div>
    </div>
  );
}
