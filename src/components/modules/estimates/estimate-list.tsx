"use client";

import { EmptyState } from "@/components/common/empty-state";
import { CreateEstimateForm } from "@/components/modules/estimates/create-estimate-form";
import { EstimateCard } from "@/components/modules/estimates/estimate-card";
import { EstimateVersionHistory } from "@/components/modules/estimates/estimate-version-history";
import type { WorkOrderEstimate } from "@/types/estimate.type";
import type { Role } from "@/types/user.type";
import type { WorkOrderStatus } from "@/types/work-order.type";

export function EstimateList({
  estimates,
  workOrderId,
  role,
  workOrderStatus,
}: {
  estimates: WorkOrderEstimate[];
  workOrderId: string;
  role: Role | undefined;
  workOrderStatus: WorkOrderStatus;
}) {
  const ordered = [...estimates].sort(
    (first, second) => second.versionNumber - first.versionNumber,
  );
  const latest = ordered[0];
  const canCreate =
    role === "TECHNICIAN" &&
    (workOrderStatus === "ARRIVED" ||
      workOrderStatus === "IN_PROGRESS" ||
      latest?.status === "REVISION_REQUESTED");
  const mode = !latest
    ? "create"
    : latest.status === "REVISION_REQUESTED"
      ? "revision"
      : "additional";

  return (
    <div className="space-y-4">
      {latest ? (
        <EstimateCard
          estimate={latest}
          workOrderId={workOrderId}
          role={role}
          actionable={role === "CUSTOMER" && latest.status === "SENT"}
          hasPreviousVersions={ordered.length > 1}
        />
      ) : (
        <EmptyState
          compact
          title="No estimate sent"
          description="An estimate appears here after the technician sends it for this work order."
        />
      )}

      <EstimateVersionHistory estimates={ordered} />

      {canCreate ? (
        <CreateEstimateForm
          workOrderId={workOrderId}
          nextVersion={(latest?.versionNumber ?? 0) + 1}
          mode={mode}
          initialItems={latest?.items ?? []}
          initialValidUntil={latest?.validUntil ?? null}
        />
      ) : null}
    </div>
  );
}
