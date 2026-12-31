import { Badge, BadgeDot } from "@/components/ui/badge";
import {
  ROLE_LABELS,
  type Role,
  USER_STATUS_LABELS,
  type UserStatus,
} from "@/types";

const STATUS_VARIANT: Record<UserStatus, "success" | "warning" | "danger"> = {
  ACTIVE: "success",
  SUSPENDED: "warning",
  DELETED: "danger",
};

export function RoleBadge({ role }: { role: Role }) {
  return <Badge variant="outline">{ROLE_LABELS[role]}</Badge>;
}

export function UserStatusBadge({ status }: { status: UserStatus }) {
  return (
    <Badge variant={STATUS_VARIANT[status]}>
      <BadgeDot />
      {USER_STATUS_LABELS[status]}
    </Badge>
  );
}
