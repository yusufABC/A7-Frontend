"use client";

import { cn } from "cn";
import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { ErrorPanel } from "@/components/modules/public/error-panel";
import {
  ServiceCard,
  ServiceCardSkeleton,
} from "@/components/modules/public/service-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useServices } from "@/hooks/service/use-services";
import { getApiErrorMessage } from "@/lib/apiError";

const SKELETON_KEYS = ["a", "b", "c", "d", "e", "f"] as const;

function matchesSearch(
  service: { name: string; description: string | null; requiredSkill: string },
  term: string,
): boolean {
  if (!term) return true;
  const needle = term.trim().toLowerCase();
  if (!needle) return true;

  return [service.name, service.description ?? "", service.requiredSkill].some(
    (value) => value.toLowerCase().includes(needle),
  );
}

/**
 * Catalog with instant client-side search and a skill filter. No reload, no
 * fetch per keystroke: the public service list is small and already cached.
 */
export function ServicesCatalog() {
  const { data, isPending, isError, error, refetch, isFetching } =
    useServices();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeSkill, setActiveSkill] = useState<string | null>(null);

  const services = useMemo(() => data ?? [], [data]);

  const skills = useMemo(
    () =>
      Array.from(
        new Set(services.map((service) => service.requiredSkill)),
      ).sort((left, right) => left.localeCompare(right)),
    [services],
  );

  const filtered = useMemo(
    () =>
      services.filter(
        (service) =>
          matchesSearch(service, searchTerm) &&
          (activeSkill === null || service.requiredSkill === activeSkill),
      ),
    [services, searchTerm, activeSkill],
  );

  const hasFilters = searchTerm.trim().length > 0 || activeSkill !== null;

  const clearFilters = () => {
    setSearchTerm("");
    setActiveSkill(null);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4 sm:p-5">
        <div className="flex flex-col gap-2">
          <label htmlFor="service-search" className="text-sm font-medium">
            Search services
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="service-search"
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Try “AC repair” or “plumbing”"
              className="pr-10 pl-9"
            />
            {searchTerm ? (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-1 flex size-8 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            ) : null}
          </div>
        </div>

        <fieldset className="min-w-0">
          <legend className="mb-2 text-sm font-medium">Filter by skill</legend>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={activeSkill === null}
              onClick={() => setActiveSkill(null)}
              className={cn(
                "inline-flex h-9 items-center rounded-full border px-3 text-sm font-medium transition-colors max-sm:h-11",
                activeSkill === null
                  ? "border-secondary bg-secondary text-secondary-foreground"
                  : "border-border bg-surface text-foreground hover:bg-accent",
              )}
            >
              All skills
            </button>
            {skills.map((skill) => (
              <button
                key={skill}
                type="button"
                aria-pressed={activeSkill === skill}
                onClick={() =>
                  setActiveSkill((current) =>
                    current === skill ? null : skill,
                  )
                }
                className={cn(
                  "inline-flex h-9 items-center rounded-full border px-3 text-sm font-medium transition-colors max-sm:h-11",
                  activeSkill === skill
                    ? "border-secondary bg-secondary text-secondary-foreground"
                    : "border-border bg-surface text-foreground hover:bg-accent",
                )}
              >
                {skill}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <p aria-live="polite" className="text-sm text-muted-foreground">
        {isPending
          ? "Loading services"
          : isError
            ? "Services could not be loaded"
            : services.length === 0
              ? "No services published yet"
              : filtered.length === services.length
                ? `${services.length} services`
                : `${filtered.length} of ${services.length} services`}
      </p>

      {isPending ? (
        <div
          aria-hidden="true"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          {SKELETON_KEYS.map((key) => (
            <ServiceCardSkeleton key={key} />
          ))}
        </div>
      ) : null}

      {isError ? (
        <ErrorPanel
          title="Can't load the service catalog."
          message={getApiErrorMessage(error)}
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      ) : null}

      {!isPending && !isError && services.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface px-5 py-8">
          <p className="text-sm font-medium text-foreground">
            No services are published yet.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            The catalog is being set up. Check back soon.
          </p>
        </div>
      ) : null}

      {!isPending &&
      !isError &&
      services.length > 0 &&
      filtered.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface px-5 py-8">
          <p className="text-sm font-medium text-foreground">
            No services match that search.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try a shorter term or a different skill.
          </p>
          {hasFilters ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={clearFilters}
            >
              Clear filters
            </Button>
          ) : null}
        </div>
      ) : null}

      {!isPending && !isError && filtered.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((service) => (
            <li key={service.id} className="flex">
              <ServiceCard service={service} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
