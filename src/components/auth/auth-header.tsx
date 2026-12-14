import type { ReactNode } from "react";

/**
 * Page heading for the auth column. The amber rule is the same marker used on
 * the sidebar's active item, so auth pages read as part of the product.
 */
export default function AuthHeader({
  title,
  description,
}: {
  title: string;
  description: ReactNode;
}) {
  return (
    <header>
      <span
        aria-hidden="true"
        className="block h-1 w-10 rounded-full bg-primary"
      />
      <h1 className="mt-4 text-2xl text-foreground">{title}</h1>
      <p className="mt-2 max-w-[46ch] text-sm text-muted-foreground">
        {description}
      </p>
    </header>
  );
}
