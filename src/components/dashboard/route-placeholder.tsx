import { Hammer } from "lucide-react";

/**
 * Shared stand-in for a route whose feature has not been built yet. It keeps
 * navigation honest: the page exists, is guarded, and names the feature that
 * will replace it.
 */
export function RoutePlaceholder({
  title,
  feature,
  description,
}: {
  title: string;
  feature: string;
  description: string;
}) {
  return (
    <section className="flex flex-col gap-6">
      <header className="max-w-[68ch] border-b border-border pb-5">
        <h1 className="text-xl text-foreground">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      </header>

      <div className="flex max-w-xl items-start gap-3 rounded-lg border border-border bg-surface p-5">
        <span
          aria-hidden="true"
          className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-surface-muted"
        >
          <Hammer className="size-4 text-muted-foreground" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground">
            Coming in {feature}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            This route is live and access-checked. The working screen is built
            in {feature}.
          </p>
        </div>
      </div>
    </section>
  );
}
