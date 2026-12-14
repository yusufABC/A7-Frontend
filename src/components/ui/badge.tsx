import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

/**
 * Signal variants follow the status map in design-system/fsms/MASTER.md:
 * soft surface, strong text, and always paired with a written label.
 * Use `BadgeDot` so the state reads without relying on color alone.
 */
const badgeVariants = cva(
  "group/badge inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1.5 rounded-full border border-transparent px-2.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-invalid:border-destructive [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        neutral: "bg-signal-neutral-surface text-signal-neutral",
        success: "bg-signal-success-surface text-signal-success",
        warning: "bg-signal-warning-surface text-signal-warning",
        danger: "bg-signal-danger-surface text-signal-danger",
        info: "bg-signal-info-surface text-signal-info",
        assigned: "bg-signal-assigned-surface text-signal-assigned",
        arrived: "bg-signal-arrived-surface text-signal-arrived",
        done: "bg-signal-done-surface text-signal-done",
        outline: "border-border-strong bg-surface text-foreground",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

function Badge({
  className,
  variant = "neutral",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props,
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  });
}

function BadgeDot({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="badge-dot"
      aria-hidden="true"
      className={cn("size-1.5 shrink-0 rounded-full bg-current", className)}
      {...props}
    />
  );
}

export { Badge, BadgeDot, badgeVariants };
