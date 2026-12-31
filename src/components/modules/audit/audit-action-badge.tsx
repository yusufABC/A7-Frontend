import type { VariantProps } from "class-variance-authority";
import { Badge, BadgeDot, type badgeVariants } from "@/components/ui/badge";
import {
  type AuditActionGroup,
  auditActionGroup,
  auditActionLabel,
} from "./audit-format";

type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;

const GROUP_VARIANTS: Record<AuditActionGroup, BadgeVariant> = {
  request: "info",
  assignment: "assigned",
  estimate: "warning",
  workOrder: "success",
  payment: "done",
  userAdmin: "danger",
  application: "arrived",
};

/** Action badge: text + color group; unknown actions fall back to neutral. */
export function AuditActionBadge({ action }: { action: string }) {
  const group = auditActionGroup(action);
  const variant: BadgeVariant = group ? GROUP_VARIANTS[group] : "neutral";

  return (
    <Badge variant={variant}>
      <BadgeDot />
      {auditActionLabel(action)}
    </Badge>
  );
}
